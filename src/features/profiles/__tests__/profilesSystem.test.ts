import { profileService, generateDefaultProfiles } from '../services/profileService';

export function runProfilesTests() {
  const accountId = 'test-family@fenzo.tv';
  const profiles = generateDefaultProfiles(accountId);
  
  if (profiles.length !== 3) {
    throw new Error('Default profiles count should be 3');
  }

  // Verify max limit is 3
  const maxAllowed = profileService.getMaxProfilesForPlan('cinema');
  if (maxAllowed !== 3) {
    throw new Error(`Max profiles allowed should be 3, got ${maxAllowed}`);
  }

  // Deleting one profile leaves 2, allowing a new one to be created up to 3
  const deletedOne = profileService.deleteProfile(accountId, profiles[2].id);
  if (deletedOne.length !== 2) {
    throw new Error('Should have 2 profiles after deleting one');
  }

  const newProf = profileService.createProfile(
    accountId,
    {
      name: 'Baby Leo',
      avatarUrl: 'https://example.com/avatar.jpg',
      accentColor: 'rose',
      profileType: 'kids',
      isKids: true,
      language: 'en',
      pinCode: '1234',
    },
    'cinema'
  );

  if (!newProf || newProf.name !== 'Baby Leo' || !newProf.isKids) {
    throw new Error('Failed to create new kids profile');
  }

  // Attempting to create a 4th profile should throw
  let threwAtLimit = false;
  try {
    profileService.createProfile(
      accountId,
      {
        name: 'Fourth Profile',
        avatarUrl: 'https://example.com/avatar.jpg',
        accentColor: 'yellow',
        profileType: 'adult',
        isKids: false,
        language: 'en',
      },
      'cinema'
    );
  } catch {
    threwAtLimit = true;
  }

  if (!threwAtLimit) {
    throw new Error('Expected createProfile to reject when at 3 profiles');
  }

  const updated = profileService.updateProfile(accountId, {
    id: newProf.id,
    name: 'Leo Kids',
  });

  const found = updated.find((p) => p.id === newProf.id);
  if (!found || found.name !== 'Leo Kids') {
    throw new Error('Failed to update profile name');
  }

  const verified = profileService.verifyPin(found, '1234');
  if (!verified) {
    throw new Error('PIN verification failed');
  }

  console.log('ALL FENZO MULTI-PROFILE SYSTEM TESTS PASSED');
}

runProfilesTests();
