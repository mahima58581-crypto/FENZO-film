import { LocalizedText } from '../../../types/streaming';

export type RatingSystemId = 'US' | 'IR' | 'MENA' | 'UK';

export type NormalizedAgeTier = 'G' | 'PG' | 'PG13' | 'R16' | 'R18';

export type WarningCategory =
  | 'violence'
  | 'frightening_scenes'
  | 'inappropriate_language'
  | 'mature_themes';

export type WarningSeverity = 'mild' | 'moderate' | 'strong';

export interface ContentWarningItem {
  category: WarningCategory;
  severity: WarningSeverity;
  reason: LocalizedText;
}

export interface ContentAdvisoryRecord {
  mediaId: string;
  verifiedSourceRating: string;
  warnings: ContentWarningItem[];
  sourceNote: string;
}

export interface RatingTierDefinition {
  code: string;
  minAge: number | null;
  label: LocalizedText;
  description: LocalizedText;
}

export interface RatingSystemConfig {
  id: RatingSystemId;
  name: LocalizedText;
  countryLabel: LocalizedText;
  tiers: Record<NormalizedAgeTier, RatingTierDefinition>;
}

export interface ResolvedAgeRating {
  systemId: RatingSystemId;
  tier: NormalizedAgeTier;
  code: string;
  sourceCode: string;
  minAge: number | null;
  label: LocalizedText;
  description: LocalizedText;
}
