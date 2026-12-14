import { MediaItem } from '../../../types/streaming';
import {
  ContentAdvisoryRecord,
  ContentWarningItem,
  RatingSystemId,
  ResolvedAgeRating,
} from '../models/contentRatingModel';
import { RATING_SYSTEMS, RAW_RATING_TO_TIER } from '../data/ratingSystems';
import { VERIFIED_CONTENT_ADVISORIES } from '../data/verifiedAdvisories';

export const RATING_SYSTEM_STORAGE_KEY = 'fenzo_rating_system_v1';
const ACKNOWLEDGED_WARNINGS_STORAGE_KEY = 'fenzo_ack_warnings_v1';

function normalizeRatingKey(rawRating?: string | null): string | null {
  if (!rawRating || typeof rawRating !== 'string') return null;
  const cleaned = rawRating.trim().toUpperCase();
  if (!cleaned || cleaned === 'UNKNOWN' || cleaned === 'N/A' || cleaned === 'UNRATED' || cleaned === 'NR') {
    return null;
  }
  return cleaned;
}

export const contentRatingService = {
  getConfiguredRatingSystem(): RatingSystemId {
    if (typeof window === 'undefined') return 'US';
    try {
      const raw = window.localStorage.getItem(RATING_SYSTEM_STORAGE_KEY);
      if (raw === 'US' || raw === 'IR' || raw === 'MENA' || raw === 'UK') {
        return raw;
      }
    } catch {
      // Ignore storage access errors
    }
    return 'US';
  },

  setConfiguredRatingSystem(systemId: RatingSystemId): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(RATING_SYSTEM_STORAGE_KEY, systemId);
    } catch {
      // Ignore storage quota errors
    }
  },

  /**
   * Resolves a verified age rating badge for the active country system.
   * Returns null whenever source rating metadata is absent or unknown
   * so the UI hides unknown ratings rather than inventing them.
   */
  resolveAgeRating(
    rawRating: string | null | undefined,
    systemId?: RatingSystemId
  ): ResolvedAgeRating | null {
    const key = normalizeRatingKey(rawRating);
    if (!key) return null;

    const tier = RAW_RATING_TO_TIER[key];
    if (!tier) return null;

    const resolvedSystemId = systemId ?? contentRatingService.getConfiguredRatingSystem();
    const system = RATING_SYSTEMS[resolvedSystemId] || RATING_SYSTEMS.US;
    const def = system.tiers[tier];
    if (!def) return null;

    return {
      systemId: system.id,
      tier,
      code: def.code,
      sourceCode: rawRating!.trim(),
      minAge: def.minAge,
      label: def.label,
      description: def.description,
    };
  },

  /**
   * Returns verified warnings only if present in verified advisory metadata.
   * Never fabricates warnings from genre guesses or missing fields.
   */
  getVerifiedWarnings(mediaId: string): ContentWarningItem[] {
    const record: ContentAdvisoryRecord | undefined = VERIFIED_CONTENT_ADVISORIES[mediaId];
    if (!record || !Array.isArray(record.warnings)) return [];
    return record.warnings;
  },

  getMediaContentInfo(
    media: Pick<MediaItem, 'id' | 'rating'>,
    systemId?: RatingSystemId
  ): {
    ageRating: ResolvedAgeRating | null;
    warnings: ContentWarningItem[];
    hasAnyInfo: boolean;
  } {
    const resolvedSystemId = systemId ?? contentRatingService.getConfiguredRatingSystem();
    const ageRating = contentRatingService.resolveAgeRating(media.rating, resolvedSystemId);
    const warnings = contentRatingService.getVerifiedWarnings(media.id);
    return {
      ageRating,
      warnings,
      hasAnyInfo: Boolean(ageRating || warnings.length > 0),
    };
  },

  getAcknowledgedMediaIds(): string[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(ACKNOWLEDGED_WARNINGS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  },

  acknowledgeMediaWarning(mediaId: string): void {
    if (typeof window === 'undefined') return;
    try {
      const existing = this.getAcknowledgedMediaIds();
      if (!existing.includes(mediaId)) {
        window.localStorage.setItem(
          ACKNOWLEDGED_WARNINGS_STORAGE_KEY,
          JSON.stringify([mediaId, ...existing].slice(0, 60))
        );
      }
    } catch {
      // Ignore storage quota errors
    }
  },

  clearAcknowledgedWarnings(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(ACKNOWLEDGED_WARNINGS_STORAGE_KEY);
    } catch {
      // Ignore
    }
  },

  /**
   * Playback is NEVER blocked if rating/warning info is unknown.
   * Pre-playback modal is shown only when verified warnings exist AND
   * the rating tier is mature/restricted (PG13/R16/R18) or strong warnings exist,
   * and the user has not opted out of future warnings for this title.
   */
  shouldShowPrePlaybackWarning(
    media: Pick<MediaItem, 'id' | 'rating'>,
    isTrailer = false,
    systemId?: RatingSystemId
  ): boolean {
    if (isTrailer) return false;
    const resolvedSystemId = systemId ?? contentRatingService.getConfiguredRatingSystem();
    const { ageRating, warnings } = contentRatingService.getMediaContentInfo(media, resolvedSystemId);
    if (!ageRating || warnings.length === 0) return false;

    const hasRelevantAdvisory =
      ageRating.tier === 'R16' ||
      ageRating.tier === 'R18' ||
      warnings.some((w) => w.severity === 'strong' || w.severity === 'moderate');

    if (!hasRelevantAdvisory) return false;
    const acked = this.getAcknowledgedMediaIds();
    return !acked.includes(media.id);
  },
};
