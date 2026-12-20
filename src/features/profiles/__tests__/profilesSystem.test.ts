import { profileService, generateDefaultProfiles } from '../services/profileService';

export function runProfilesTests() {
  const freeAccountId = 'test-free@fenzo.tv';
  const freeProfiles = generateDefaultProfiles(freeAccountId);

  if (freeProfiles.length !== 3) {
    throw new Error(`Default profiles count should be 3, got ${freeProfiles.length}`);
  }

  // Verify Free = 5 and Premium = 10 limits
  const freeMax = profileService.getMaxProfilesForPlan('free');
  const premiumMax = profileService.getMaxProfilesForPlan('cinema');
  if (freeMax !== 5) {
    throw new Error(`Free max profiles should be 5, got ${freeMax}`);
  }
  if (premiumMax !== 10) {
    throw new Error(`Premium max profiles should be 10, got ${premiumMax}`);
  }

  // Owner profile must not be deletable
  const owner = freeProfiles.find((p) => p.isOwner) || freeProfiles[0];
  let threwOnOwnerDelete = false;
  try {
    profileService.deleteProfile(freeAccountId, owner.id);
  } catch {
    threwOnOwnerDelete = true;
  }
  if (!threwOnOwnerDelete) {
    throw new Error('Expected deleteProfile to protect the primary owner profile');
  }

  // Create up to 5 on Free plan
  const prof4 = profileService.createProfile(
    freeAccountId,
    {
      name: 'Member Four',
      avatarUrl: 'https://example.com/avatar4.jpg',
      accentColor: 'rose',
      profileType: 'kids',
      isKids: true,
      language: 'en',
      pinCode: '1234',
    },
    'free'
  );
  profileService.createProfile(
    freeAccountId,
    {
      name: 'Member Five',
      avatarUrl: 'https://example.com/avatar5.jpg',
      accentColor: 'yellow',
      profileType: 'adult',
      isKids: false,
      language: 'en',
    },
    'free'
  );

  // Attempting to create a 6th profile on Free should throw
  let threwAtFreeLimit = false;
  try {
    profileService.createProfile(
      freeAccountId,
      {
        name: 'Sixth Profile',
        avatarUrl: 'https://example.com/avatar6.jpg',
        accentColor: 'yellow',
        profileType: 'adult',
        isKids: false,
        language: 'en',
      },
      'free'
    );
  } catch {
    threwAtFreeLimit = true;
  }
  if (!threwAtFreeLimit) {
    throw new Error('Expected createProfile to reject when Free plan reaches 5 profiles');
  }

  // Deleting an eligible profile updates capacity and allows creating a replacement
  const afterDelete = profileService.deleteProfile(freeAccountId, prof4.id);
  if (afterDelete.length !== 4) {
    throw new Error(`Should have 4 profiles after deleting eligible profile, got ${afterDelete.length}`);
  }

  const replacement = profileService.createProfile(
    freeAccountId,
    {
      name: 'Leo Kids',
      avatarUrl: 'https://example.com/leo.jpg',
      accentColor: 'rose',
      profileType: 'kids',
      isKids: true,
      language: 'en',
      pinCode: '1234',
    },
    'free'
  );

  const verified = profileService.verifyPin(replacement, '1234');
  if (!verified) {
    throw new Error('PIN verification failed');
  }

  // Premium plan allows creating profiles past 5 up to 10
  profileService.createProfile(
    freeAccountId,
    {
      name: 'Premium Six',
      avatarUrl: 'https://example.com/p6.jpg',
      accentColor: 'yellow',
      profileType: 'adult',
      isKids: false,
      language: 'en',
    },
    'premium'
  );

  console.log('ALL FENZO SUBSCRIPTION PROFILE LIMIT TESTS PASSED');
}

runProfilesTests();

