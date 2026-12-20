import { Language, LocalizedText, UserPreferences } from '../../../types/streaming';

export type ProfileType = 'adult' | 'teen' | 'kids';

export type ProfileTier = 'standard' | 'premium';

export type ProfileAccentColor = 'yellow' | 'blue' | 'purple' | 'emerald' | 'rose';

export interface ProfilePortraitAsset {
  id: string;
  url: string;
  tier: ProfileTier;
  recommendedType: ProfileType;
  label: LocalizedText;
  editionNote: LocalizedText;
}

export interface Profile {
  id: string;
  accountId: string;
  name: string;
  avatarUrl: string;
  accentColor: ProfileAccentColor;
  profileType: ProfileType;
  tier?: ProfileTier;
  isKids: boolean;
  language: Language;
  pinCodeHash: string | null;
  preferences: UserPreferences;
  createdAt: number;
  updatedAt: number;
  isDefault?: boolean;
  isOwner?: boolean;
}

export interface ProfileCreationInput {
  name: string;
  avatarUrl: string;
  accentColor: ProfileAccentColor;
  profileType: ProfileType;
  tier?: ProfileTier;
  isKids: boolean;
  language: Language;
  pinCode?: string;
}

export interface ProfileUpdateInput extends Partial<ProfileCreationInput> {
  id: string;
}
