import { Language, UserPreferences } from '../../../types/streaming';

export type ProfileType = 'adult' | 'teen' | 'kids';

export type ProfileAccentColor = 'yellow' | 'blue' | 'purple' | 'emerald' | 'rose';

export interface Profile {
  id: string;
  accountId: string;
  name: string;
  avatarUrl: string;
  accentColor: ProfileAccentColor;
  profileType: ProfileType;
  isKids: boolean;
  language: Language;
  pinCodeHash: string | null;
  preferences: UserPreferences;
  createdAt: number;
  updatedAt: number;
  isDefault?: boolean;
}

export interface ProfileCreationInput {
  name: string;
  avatarUrl: string;
  accentColor: ProfileAccentColor;
  profileType: ProfileType;
  isKids: boolean;
  language: Language;
  pinCode?: string;
}

export interface ProfileUpdateInput extends Partial<ProfileCreationInput> {
  id: string;
}
