import { useCallback, useEffect, useMemo, useState } from 'react';
import { UserAccount } from '../../../types/streaming';
import { Profile, ProfileCreationInput, ProfileUpdateInput } from '../models/profileModel';
import { ProfileLimitError, profileService } from '../services/profileService';
import {
  ProfileCreationGuardResult,
  SubscriptionAccessService,
} from '../services/SubscriptionAccessService';

export function useProfiles(account: UserAccount) {
  const accountId = account.email || 'layla@fenzocinema.com';
  const [profiles, setProfiles] = useState<Profile[]>(() => profileService.getProfiles(accountId));
  const [activeProfileId, setActiveProfileId] = useState<string | null>(() => {
    const storedActive = profileService.getActiveProfileId();
    const list = profileService.getProfiles(accountId);
    if (storedActive && list.some((p) => p.id === storedActive)) {
      return storedActive;
    }
    const def = list.find((p) => p.isOwner) || list.find((p) => p.isDefault) || list[0];
    return def ? def.id : null;
  });

  const [pinModalProfile, setPinModalProfile] = useState<Profile | null>(null);
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  useEffect(() => {
    const list = profileService.getProfiles(accountId);
    setProfiles(list);
    if (!activeProfileId || !list.some((p) => p.id === activeProfileId)) {
      const def = list.find((p) => p.isOwner) || list.find((p) => p.isDefault) || list[0];
      if (def) {
        setActiveProfileId(def.id);
        profileService.setActiveProfileId(def.id);
      }
    }
  }, [accountId, activeProfileId]);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0] || null;

  const limitSnapshot = useMemo(
    () => SubscriptionAccessService.getLimitSnapshot(account, profiles),
    [account, profiles]
  );

  const canCreateProfile = useCallback(
    (candidateName?: string): ProfileCreationGuardResult =>
      SubscriptionAccessService.canCreateProfile(account, profiles, candidateName),
    [account, profiles]
  );

  const canDeleteProfile = useCallback(
    (profile: Profile): boolean => SubscriptionAccessService.canDeleteProfile(profile, profiles),
    [profiles]
  );

  const isPrimaryOwner = useCallback(
    (profile: Profile): boolean =>
      SubscriptionAccessService.isPrimaryOwnerProfile(profile, profiles),
    [profiles]
  );

  const selectProfile = useCallback(
    (profileId: string, pinInput?: string): boolean => {
      const target = profiles.find((p) => p.id === profileId);
      if (!target) return false;

      if (target.pinCodeHash) {
        if (!pinInput) {
          setPinModalProfile(target);
          return false;
        }
        const ok = profileService.verifyPin(target, pinInput);
        if (!ok) {
          return false;
        }
      }

      setPinModalProfile(null);
      setActiveProfileId(target.id);
      profileService.setActiveProfileId(target.id);
      return true;
    },
    [profiles]
  );

  const createProfile = useCallback(
    (input: ProfileCreationInput): Profile | null => {
      setProfileError(null);
      try {
        const created = profileService.createProfile(accountId, input, account);
        const updated = profileService.getProfiles(accountId);
        setProfiles(updated);
        return created;
      } catch (err) {
        if (err instanceof ProfileLimitError) {
          setProfileError(err.localizedMessage.ar);
          if (err.code === 'limit_reached' && limitSnapshot.isFreePlan) {
            setUpgradeDialogOpen(true);
          }
          throw err;
        }
        throw err;
      }
    },
    [accountId, account, limitSnapshot.isFreePlan]
  );

  const updateProfile = useCallback(
    (input: ProfileUpdateInput): void => {
      setProfileError(null);
      try {
        const updated = profileService.updateProfile(accountId, input);
        setProfiles(updated);
      } catch (err) {
        if (err instanceof ProfileLimitError) {
          setProfileError(err.localizedMessage.ar);
        }
        throw err;
      }
    },
    [accountId]
  );

  const deleteProfile = useCallback(
    (profileId: string): boolean => {
      setProfileError(null);
      try {
        const updated = profileService.deleteProfile(accountId, profileId);
        setProfiles(updated);
        if (activeProfileId === profileId && updated.length > 0) {
          const next = updated.find((p) => p.isOwner) || updated[0];
          setActiveProfileId(next.id);
          profileService.setActiveProfileId(next.id);
        }
        return true;
      } catch (err) {
        if (err instanceof ProfileLimitError) {
          setProfileError(err.localizedMessage.ar);
          return false;
        }
        throw err;
      }
    },
    [accountId, activeProfileId]
  );

  const setDefaultProfile = useCallback(
    (profileId: string): void => {
      const updated = profileService.setDefaultProfile(accountId, profileId);
      setProfiles(updated);
    },
    [accountId]
  );

  const refreshProfiles = useCallback(() => {
    setProfiles(profileService.getProfiles(accountId));
  }, [accountId]);

  return {
    profiles,
    activeProfile,
    activeProfileId,
    subscriptionPlan: limitSnapshot.subscriptionPlan,
    limitSnapshot,
    maxProfilesAllowed: limitSnapshot.maxProfiles,
    pinModalProfile,
    setPinModalProfile,
    upgradeDialogOpen,
    setUpgradeDialogOpen,
    profileError,
    clearProfileError: () => setProfileError(null),
    canCreateProfile,
    canDeleteProfile,
    isPrimaryOwner,
    selectProfile,
    createProfile,
    updateProfile,
    deleteProfile,
    setDefaultProfile,
    refreshProfiles,
  };
}
