import { useCallback, useEffect, useMemo, useState } from 'react';
import { SubtitleLang, SubtitleSize } from '../../../types/streaming';
import { AudioTrackOption, SubtitleTrackOption } from '../../player/types';
import { DetectedAudioTrack, DetectedSubtitleTrack } from '../models/mediaTrackModel';
import {
  getVideoAudioTracks,
  html5MediaTrackAdapter,
  mediaTrackService,
} from '../services/mediaTrackService';

interface UseMediaTracksOptions {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  manifestSubtitles: SubtitleTrackOption[];
  manifestAudio: AudioTrackOption[];
  initialSubtitleLang: SubtitleLang;
  initialSubtitleSize: SubtitleSize;
  initialAudioLang: string;
  sourceKey: string;
}

export function useMediaTracks({
  videoRef,
  manifestSubtitles,
  manifestAudio,
  initialSubtitleLang,
  initialSubtitleSize,
  initialAudioLang,
  sourceKey,
}: UseMediaTracksOptions) {
  const saved = useMemo(() => mediaTrackService.getSavedPreferences(), []);

  const mappedSubtitles = useMemo(
    () => mediaTrackService.mapManifestSubtitles(manifestSubtitles),
    [manifestSubtitles]
  );

  const [detectedSubtitles, setDetectedSubtitles] =
    useState<DetectedSubtitleTrack[]>(mappedSubtitles);

  const [detectedAudioTracks, setDetectedAudioTracks] = useState<DetectedAudioTrack[]>(() =>
    mediaTrackService.mapManifestAudio(manifestAudio, initialAudioLang)
  );

  const [subtitleLang, setSubtitleLangState] = useState<SubtitleLang>(() =>
    mediaTrackService.resolveInitialSubtitleLang(
      saved.subtitleEnabled === false ? 'off' : saved.subtitleLang ?? initialSubtitleLang,
      mappedSubtitles
    )
  );

  const [subtitleSize, setSubtitleSizeState] = useState<SubtitleSize>(() =>
    mediaTrackService.normalizeSubtitleSize(saved.subtitleSize ?? initialSubtitleSize)
  );

  const [selectedAudioId, setSelectedAudioIdState] = useState<string>(() =>
    mediaTrackService.resolveInitialAudioId(saved.audioLang ?? initialAudioLang, detectedAudioTracks)
  );

  // Sync detected tracks from HTML5 video element when metadata/tracks change
  const refreshDetectedTracks = useCallback(() => {
    const video = videoRef.current;
    const nextSubs = html5MediaTrackAdapter.detectSubtitleTracks(video, mappedSubtitles);
    setDetectedSubtitles(nextSubs);

    const mappedAudio = mediaTrackService.mapManifestAudio(manifestAudio, selectedAudioId);
    const nextAudio = html5MediaTrackAdapter.detectAudioTracks(video, mappedAudio);
    setDetectedAudioTracks(nextAudio);

    setSubtitleLangState((prev) =>
      mediaTrackService.resolveInitialSubtitleLang(prev, nextSubs)
    );
    setSelectedAudioIdState((prev) =>
      mediaTrackService.resolveInitialAudioId(prev, nextAudio)
    );
  }, [manifestAudio, mappedSubtitles, selectedAudioId, videoRef]);

  useEffect(() => {
    refreshDetectedTracks();
    const video = videoRef.current;
    if (!video) return;

    const handleSync = () => refreshDetectedTracks();
    video.addEventListener('loadedmetadata', handleSync);
    video.textTracks?.addEventListener?.('addtrack', handleSync);
    video.textTracks?.addEventListener?.('removetrack', handleSync);

    const audioList = getVideoAudioTracks(video);
    audioList?.addEventListener?.('addtrack', handleSync);
    audioList?.addEventListener?.('removetrack', handleSync);

    return () => {
      video.removeEventListener('loadedmetadata', handleSync);
      video.textTracks?.removeEventListener?.('addtrack', handleSync);
      video.textTracks?.removeEventListener?.('removetrack', handleSync);
      audioList?.removeEventListener?.('addtrack', handleSync);
      audioList?.removeEventListener?.('removetrack', handleSync);
    };
  }, [refreshDetectedTracks, sourceKey, videoRef]);

  const setSubtitleLang = useCallback(
    (nextLang: SubtitleLang) => {
      const available = detectedSubtitles.some((t) => t.id === nextLang && t.available);
      const resolved: SubtitleLang = nextLang === 'off' || available ? nextLang : 'off';
      setSubtitleLangState(resolved);
      html5MediaTrackAdapter.applySubtitleSelection(videoRef.current, resolved);
      mediaTrackService.savePreferences({
        subtitleLang: resolved,
        subtitleEnabled: resolved !== 'off',
      });
    },
    [detectedSubtitles, videoRef]
  );

  const toggleSubtitles = useCallback(() => {
    if (subtitleLang !== 'off') {
      setSubtitleLang('off');
    } else {
      const fallback =
        detectedSubtitles.find((t) => t.id !== 'off' && t.available)?.id || 'off';
      setSubtitleLang(fallback);
    }
  }, [detectedSubtitles, setSubtitleLang, subtitleLang]);

  const setSubtitleSize = useCallback((size: SubtitleSize) => {
    setSubtitleSizeState(size);
    mediaTrackService.savePreferences({ subtitleSize: size });
  }, []);

  const setSelectedAudioId = useCallback(
    (audioId: string) => {
      const target = detectedAudioTracks.find((a) => a.id === audioId && a.available);
      if (!target) return;
      html5MediaTrackAdapter.applyAudioSelection(videoRef.current, target.id);
      setSelectedAudioIdState(target.id);
      mediaTrackService.savePreferences({ audioLang: target.languageCode || target.id });
    },
    [detectedAudioTracks, videoRef]
  );

  const availableSubtitleCount = detectedSubtitles.filter(
    (t) => t.id !== 'off' && t.available
  ).length;
  const availableAudioCount = detectedAudioTracks.filter((a) => a.available).length;

  return {
    detectedSubtitles,
    detectedAudioTracks,
    subtitleLang,
    subtitleSize,
    selectedAudioId,
    availableSubtitleCount,
    availableAudioCount,
    setSubtitleLang,
    toggleSubtitles,
    setSubtitleSize,
    setSelectedAudioId,
  };
}
