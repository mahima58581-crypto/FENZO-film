import { Language, LocalizedText, SubtitleLang, SubtitleSize } from '../../../types/streaming';
import { AudioTrackOption, SubtitleTrackOption } from '../../player/types';
import {
  DetectedAudioTrack,
  DetectedSubtitleTrack,
  MediaTrackAdapter,
  MediaTrackPreferences,
} from '../models/mediaTrackModel';

export const MEDIA_TRACK_PREFS_KEY = 'fenzo_media_track_prefs_v1';

interface Html5AudioTrack {
  id?: string;
  language?: string;
  label?: string;
  kind?: string;
  enabled: boolean;
}

interface Html5AudioTrackList {
  length: number;
  [index: number]: Html5AudioTrack;
  addEventListener?: (type: string, listener: EventListenerOrEventListenerObject) => void;
  removeEventListener?: (type: string, listener: EventListenerOrEventListenerObject) => void;
}

type VideoWithAudioTracks = HTMLVideoElement & {
  audioTracks?: Html5AudioTrackList;
};

const KNOWN_LANG_LABELS: Record<string, LocalizedText> = {
  en: { en: 'English', ar: 'الإنجليزية', fa: 'انگلیسی' },
  ar: { en: 'Arabic', ar: 'العربية', fa: 'عربی' },
  fa: { en: 'Persian', ar: 'الفارسية', fa: 'فارسی' },
  fr: { en: 'French', ar: 'الفرنسية', fa: 'فرانسوی' },
  und: { en: 'Original Audio', ar: 'الصوت الأصلي', fa: 'صدای اصلی' },
};

function labelFromCode(code: string, rawLabel?: string): LocalizedText {
  const normalized = code.toLowerCase();
  if (KNOWN_LANG_LABELS[normalized]) {
    return KNOWN_LANG_LABELS[normalized];
  }
  const clean = (rawLabel || code || 'Original').trim();
  return { en: clean, ar: clean, fa: clean };
}

export function getVideoAudioTracks(videoEl: HTMLVideoElement | null): Html5AudioTrackList | null {
  if (!videoEl) return null;
  const candidate = (videoEl as VideoWithAudioTracks).audioTracks;
  if (!candidate || typeof candidate.length !== 'number') return null;
  return candidate;
}

export const html5MediaTrackAdapter: MediaTrackAdapter = {
  /**
   * Discovers real subtitle tracks from DOM <track>/TextTrackList + verified manifest tracks.
   * Unavailable tracks are never exposed as selectable options.
   */
  detectSubtitleTracks(videoEl, manifestSubtitles) {
    const offTrack = manifestSubtitles.find((t) => t.id === 'off') || {
      id: 'off' as SubtitleLang,
      srclang: 'off',
      label: { en: 'Off', ar: 'إيقاف', fa: 'خاموش' },
      src: null,
      available: true,
      source: 'manifest' as const,
    };

    const availableManifest = manifestSubtitles.filter(
      (t) => t.id !== 'off' && t.available && Boolean(t.src)
    );

    if (!videoEl || !videoEl.textTracks || videoEl.textTracks.length === 0) {
      return [offTrack, ...availableManifest];
    }

    const domMap = new Map<string, TextTrack>();
    for (let i = 0; i < videoEl.textTracks.length; i++) {
      const tr = videoEl.textTracks[i];
      if (tr.language) {
        domMap.set(tr.language.toLowerCase(), tr);
      }
    }

    const merged = availableManifest.filter((t) => {
      if (domMap.size === 0) return true;
      return domMap.has(t.srclang.toLowerCase()) || Boolean(t.src);
    });

    if (merged.length === 0) {
      return [offTrack];
    }

    return [offTrack, ...merged];
  },

  /**
   * Detects browser-exposed HTML5 audioTracks (where supported, e.g. Safari/MSE/HLS)
   * and falls back cleanly to verified manifest audio tracks without fabricating missing ones.
   */
  detectAudioTracks(videoEl, manifestAudio) {
    const nativeList = getVideoAudioTracks(videoEl);
    if (nativeList && nativeList.length > 0) {
      const detected: DetectedAudioTrack[] = [];
      for (let i = 0; i < nativeList.length; i++) {
        const track = nativeList[i];
        const code = (track.language || 'und').toLowerCase();
        detected.push({
          id: track.id || `native-audio-${i}-${code}`,
          languageCode: code,
          label: labelFromCode(code, track.label),
          channelNote: track.kind === 'main' ? 'Main' : track.kind || undefined,
          available: true,
          enabled: Boolean(track.enabled),
          source: 'html5-dom',
        });
      }
      return detected;
    }

    return manifestAudio.filter((a) => a.available);
  },

  applySubtitleSelection(videoEl, subtitleLang) {
    if (!videoEl || !videoEl.textTracks) return;
    const tracks = videoEl.textTracks;
    for (let i = 0; i < tracks.length; i++) {
      const tr = tracks[i];
      const match =
        subtitleLang !== 'off' && tr.language?.toLowerCase() === subtitleLang.toLowerCase();
      tr.mode = match ? 'hidden' : 'disabled';
    }
  },

  applyAudioSelection(videoEl, audioId) {
    const nativeList = getVideoAudioTracks(videoEl);
    if (!nativeList || nativeList.length === 0) {
      return false;
    }
    let matched = false;
    for (let i = 0; i < nativeList.length; i++) {
      const tr = nativeList[i];
      const id = tr.id || `native-audio-${i}-${(tr.language || 'und').toLowerCase()}`;
      const isTarget = id === audioId;
      tr.enabled = isTarget;
      if (isTarget) matched = true;
    }
    return matched;
  },
};

export const mediaTrackService = {
  getSavedPreferences(): Partial<MediaTrackPreferences> {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(MEDIA_TRACK_PREFS_KEY);
      if (!raw) return {};
      return JSON.parse(raw) as Partial<MediaTrackPreferences>;
    } catch {
      return {};
    }
  },

  savePreferences(patch: Partial<MediaTrackPreferences>): void {
    if (typeof window === 'undefined') return;
    try {
      const current = this.getSavedPreferences();
      window.localStorage.setItem(
        MEDIA_TRACK_PREFS_KEY,
        JSON.stringify({ ...current, ...patch })
      );
    } catch {
      // Ignore storage quota errors
    }
  },

  mapManifestSubtitles(items: SubtitleTrackOption[]): DetectedSubtitleTrack[] {
    return items.map((item) => ({
      id: item.id,
      srclang: item.srclang,
      label: item.label,
      src: item.src,
      available: item.available,
      source: 'manifest',
    }));
  },

  mapManifestAudio(items: AudioTrackOption[], selectedId: string): DetectedAudioTrack[] {
    return items.map((item) => ({
      id: item.id,
      languageCode: item.languageCode,
      label: item.label,
      channelNote: item.channelNote,
      available: item.available,
      enabled: item.id === selectedId,
      source: 'manifest',
    }));
  },

  resolveInitialSubtitleLang(
    preferred: SubtitleLang,
    availableSubtitles: DetectedSubtitleTrack[]
  ): SubtitleLang {
    if (preferred === 'off') return 'off';
    const match = availableSubtitles.find((t) => t.id === preferred && t.available);
    if (match) return match.id;
    const firstReal = availableSubtitles.find((t) => t.id !== 'off' && t.available);
    return firstReal ? 'off' : 'off';
  },

  resolveInitialAudioId(preferredAudioId: string, availableAudio: DetectedAudioTrack[]): string {
    const match = availableAudio.find(
      (a) =>
        a.available &&
        (a.id === preferredAudioId || a.languageCode === preferredAudioId)
    );
    if (match) return match.id;
    return availableAudio.find((a) => a.available)?.id || 'orig';
  },

  formatTrackSummary(
    subtitleCount: number,
    audioCount: number,
    language: Language
  ): { subtitleNote: string; audioNote: string } {
    if (language === 'ar') {
      return {
        subtitleNote:
          subtitleCount === 0
            ? 'لا تتوفر ملفات ترجمة لهذا البث.'
            : `${subtitleCount} لغات ترجمة متاحة`,
        audioNote:
          audioCount <= 1
            ? 'يتضمن هذا المصدر مساراً صوتياً واحداً فقط.'
            : `${audioCount} مسارات صوتية متاحة`,
      };
    }
    if (language === 'fa') {
      return {
        subtitleNote:
          subtitleCount === 0
            ? 'برای این جریان پخش، زیرنویسی موجود نیست.'
            : `${subtitleCount} زیرنویس در دسترس است`,
        audioNote:
          audioCount <= 1
            ? 'این منبع پخش تنها یک مسیر صوتی دارد.'
            : `${audioCount} مسیر صوتی در دسترس است`,
      };
    }
    return {
      subtitleNote:
        subtitleCount === 0
          ? 'No subtitles available for this stream.'
          : `${subtitleCount} subtitle tracks available`,
      audioNote:
        audioCount <= 1
          ? 'Only 1 audio track is present in this stream.'
          : `${audioCount} audio tracks available`,
    };
  },

  normalizeSubtitleSize(size: unknown): SubtitleSize {
    if (size === 'small' || size === 'medium' || size === 'large') return size;
    return 'medium';
  },
};
