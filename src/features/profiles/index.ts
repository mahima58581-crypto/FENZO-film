export { SubscriptionAccessService, PROFILE_LIMITS } from './services/SubscriptionAccessService';
export type {
  SubscriptionPlan,
  SubscriptionAccountRecord,
  ProfileLimitSnapshot,
  ProfileCreationGuardResult,
  ProfileGuardRejectionReason,
  ProfileGuardMessage,
  SubscriptionAccessClient,
} from './services/SubscriptionAccessService';

export { profileService, ProfileLimitError } from './services/profileService';
export { useProfiles } from './hooks/useProfiles';
export { ProfileCard } from './components/ProfileCard';
export { AddProfileCard } from './components/AddProfileCard';
export { ProfileLimitIndicator } from './components/ProfileLimitIndicator';
export { ProfileLimitGuard } from './components/ProfileLimitGuard';
export { ProfileUpgradeDialog } from './components/ProfileUpgradeDialog';
export { ProfileSelectorScreen } from './components/ProfileSelectorScreen';
export { ManageProfilesModal } from './components/ManageProfilesModal';
export { ProfileEditModal } from './components/ProfileEditModal';
