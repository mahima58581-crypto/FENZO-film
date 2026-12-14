import { useCallback, useEffect, useState } from 'react';
import { Language, UserAccount } from '../../../types/streaming';
import { Profile, ProfileCreationInput, ProfileUpdateInput } from '../models/profileModel';
import { profileService } from '../services/profileService';

export function useProfiles(account: UserAccount) {
  const accountId = account.email || 'layla@fenzocinema.com';
  const [profiles, setProfiles] = useState<Profile[]>(() => profileService.getProfiles(accountId));
  const [activeProfileId, setActiveProfileId] = useState<string | null>(() => {
    const storedActive = profileService.getActiveProfileId();
    const list = profileService.getProfiles(accountId);
    if (storedActive && list.some((p) => p.id === storedActive)) {
      return storedActive;
    }
    const def = list.find((p) => p.isDefault) || list[0];
    return def ? def.id : null;
  });

  const [pinModalProfile, setPinModalProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const list = profileService.getProfiles(accountId);
    setProfiles(list);
    if (!activeProfileId || !list.some((p) => p.id === activeProfileId)) {
      const def = list.find((p) => p.isDefault) || list[0];
      if (def) {
        setActiveProfileId(def.id);
        profileService.setActiveProfileId(def.id);
      }
    }
  }, [accountId, activeProfileId]);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0] || null;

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
    (input: ProfileCreationInput): Profile => {
      const created = profileService.createProfile(accountId, input, account.planId);
      setProfiles(profileService.getProfiles(accountId));
      return created;
    },
    [accountId, account.planId]
  );

  const updateProfile = useCallback(
    (input: ProfileUpdateInput): void => {
      const updated = profileService.updateProfile(accountId, input);
      setProfiles(updated);
    },
    [accountId]
  );

  const deleteProfile = useCallback(
    (profileId: string): void => {
      const updated = profileService.deleteProfile(accountId, profileId);
      setProfiles(updated);
      if (activeProfileId === profileId && updated.length > 0) {
        const nextId = updated[0].id;
        setActiveProfileId(nextId);
        profileService.setActiveProfileId(nextId);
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
    pinModalProfile,
    setPinModalProfile,
    selectProfile,
    createProfile,
    updateProfile,
    deleteProfile,
    setDefaultProfile,
    refreshProfiles,
    maxProfilesAllowed: profileService.getMaxProfilesForPlan(account.planId),
  };
}
