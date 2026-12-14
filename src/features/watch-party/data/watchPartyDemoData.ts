import { CATALOG, USER_AVATAR_URL } from '../../../data/catalog';
import {
  WatchPartyChatMessage,
  WatchPartyHistoryEntry,
  WatchPartyInvitation,
  WatchPartyParticipant,
  WatchPartyRoom,
} from '../types/watchParty';
import { buildWatchPartyInviteLink } from '../utils/roomHelpers';

export interface DemoFriendContact {
  id: string;
  name: string;
  handle: string;
  online: boolean;
}

export const DEMO_FRIENDS: DemoFriendContact[] = [
  { id: 'friend-sara', name: 'Sara Rahimi', handle: '@sara.cinema', online: true },
  { id: 'friend-omar', name: 'Omar Tariq', handle: '@omar_films', online: true },
  { id: 'friend-nina', name: 'Nina Laurent', handle: '@ninalaurent', online: false },
  { id: 'friend-kian', name: 'Kian Haddad', handle: '@kian_hd', online: true },
];

export const INITIAL_DEMO_ROOMS = (): WatchPartyRoom[] => {
  const now = Date.now();
  const dune = CATALOG.find((m) => m.id === 'dune-part-two') ?? CATALOG[0];
  const severance = CATALOG.find((m) => m.id === 'severance') ?? CATALOG[1] ?? CATALOG[0];
  const darkKnight = CATALOG.find((m) => m.id === 'the-dark-knight') ?? CATALOG[0];
  const interstellar = CATALOG.find((m) => m.id === 'interstellar') ?? CATALOG[0];

  const duneCode = 'FNZ-7421';
  const duneToken = 'tok_DUNE2SCREENING';
  const sevCode = 'FNZ-8814';
  const sevToken = 'tok_LUMONSEVERANCE';
  const fullCode = 'FNZ-9002';
  const fullToken = 'tok_FULLTHEATER02';
  const expiredCode = 'FNZ-1104';
  const expiredToken = 'tok_EXPIREDINV99';

  const makeParticipants = (
    hostName: string,
    hostId: string,
    count: number
  ): WatchPartyParticipant[] => {
    const base: WatchPartyParticipant[] = [
      {
        id: `p-${hostId}`,
        userId: hostId,
        name: hostName,
        avatarUrl: USER_AVATAR_URL,
        role: 'host',
        isOnline: true,
        connectionQuality: 'excellent',
        isReady: true,
        isMutedInChat: false,
        joinedAt: now - 15 * 60_000,
      },
    ];
    const guests = [
      { id: 'demo-sara', name: 'Sara Rahimi', quality: 'excellent' as const },
      { id: 'demo-omar', name: 'Omar Tariq', quality: 'good' as const },
      { id: 'demo-kian', name: 'Kian Haddad', quality: 'good' as const },
    ];
    for (let i = 0; i < Math.min(count - 1, guests.length); i++) {
      base.push({
        id: `p-${guests[i].id}`,
        userId: guests[i].id,
        name: guests[i].name,
        role: 'participant',
        isOnline: true,
        connectionQuality: guests[i].quality,
        isReady: true,
        isMutedInChat: false,
        joinedAt: now - (10 - i * 2) * 60_000,
      });
    }
    return base;
  };

  return [
    {
      id: 'room-dune-7421',
      code: duneCode,
      inviteToken: duneToken,
      inviteUrl: buildWatchPartyInviteLink(duneCode, duneToken),
      name: 'Friday IMAX Screening · Dune: Part Two',
      mediaId: dune.id,
      status: 'playing',
      hostId: 'demo-host-sara',
      hostName: 'Sara Rahimi',
      createdAt: now - 25 * 60_000,
      updatedAt: now - 30_000,
      expiresAt: now + 6 * 3600_000,
      settings: {
        privacy: 'private',
        maxCapacity: 8,
        controlMode: 'host-only',
        chatEnabled: true,
        allowParticipantInvites: true,
        restrictNewJoins: false,
        transferHostOnPermanentLeave: true,
        countdownSoundEnabled: true,
        simulationDemoEnabled: true,
      },
      playback: {
        positionSeconds: 42,
        isPlaying: true,
        playbackRate: 1,
        serverTimestamp: now - 4000,
        controllerId: 'demo-host-sara',
        sequenceNumber: 6,
        lastEventType: 'PLAY',
      },
      participants: makeParticipants('Sara Rahimi', 'demo-host-sara', 3),
      activityFeed: [
        {
          id: 'act-1',
          type: 'host',
          actorName: 'Sara Rahimi',
          message: {
            en: 'Created private screening room',
            fa: 'سالن اکران خصوصی ساخته شد',
            ar: 'تم إنشاء غرفة العرض الخاصة',
          },
          timestamp: now - 24 * 60_000,
        },
        {
          id: 'act-2',
          type: 'joined',
          actorName: 'Omar Tariq',
          message: {
            en: 'Joined the cinema lounge',
            fa: 'وارد سالن سینما شد',
            ar: 'انضم إلى صالة العرض',
          },
          timestamp: now - 14 * 60_000,
        },
      ],
    },
    {
      id: 'room-sev-8814',
      code: sevCode,
      inviteToken: sevToken,
      inviteUrl: buildWatchPartyInviteLink(sevCode, sevToken),
      name: 'Severance Marathon · Episode 1',
      mediaId: severance.id,
      episodeId: severance.seasons?.[0]?.episodes?.[0]?.id,
      seasonNumber: severance.seasons?.[0]?.seasonNumber ?? 1,
      status: 'lobby',
      hostId: 'demo-host-omar',
      hostName: 'Omar Tariq',
      createdAt: now - 12 * 60_000,
      updatedAt: now - 10_000,
      expiresAt: now + 5 * 3600_000,
      settings: {
        privacy: 'invite-only',
        maxCapacity: 6,
        controlMode: 'shared',
        chatEnabled: true,
        allowParticipantInvites: false,
        restrictNewJoins: false,
        transferHostOnPermanentLeave: true,
        countdownSoundEnabled: true,
        simulationDemoEnabled: true,
      },
      playback: {
        positionSeconds: 0,
        isPlaying: false,
        playbackRate: 1,
        episodeId: severance.seasons?.[0]?.episodes?.[0]?.id,
        seasonNumber: severance.seasons?.[0]?.seasonNumber ?? 1,
        serverTimestamp: now,
        controllerId: 'demo-host-omar',
        sequenceNumber: 1,
        lastEventType: 'SYNC_STATE',
      },
      participants: makeParticipants('Omar Tariq', 'demo-host-omar', 2),
      activityFeed: [
        {
          id: 'act-sev-1',
          type: 'host',
          actorName: 'Omar Tariq',
          message: {
            en: 'Opened waiting lobby for Severance',
            fa: 'لابی انتظار برای Severance باز شد',
            ar: 'تم فتح صالة الانتظار لمسلسل Severance',
          },
          timestamp: now - 12 * 60_000,
        },
      ],
    },
    {
      id: 'room-full-9002',
      code: fullCode,
      inviteToken: fullToken,
      inviteUrl: buildWatchPartyInviteLink(fullCode, fullToken),
      name: 'The Dark Knight · IMAX Vault',
      mediaId: darkKnight.id,
      status: 'playing',
      hostId: 'demo-host-kian',
      hostName: 'Kian Haddad',
      createdAt: now - 40 * 60_000,
      updatedAt: now - 20_000,
      expiresAt: now + 4 * 3600_000,
      settings: {
        privacy: 'private',
        maxCapacity: 2,
        controlMode: 'host-only',
        chatEnabled: true,
        allowParticipantInvites: false,
        restrictNewJoins: false,
        transferHostOnPermanentLeave: true,
        countdownSoundEnabled: true,
        simulationDemoEnabled: true,
      },
      playback: {
        positionSeconds: 185,
        isPlaying: true,
        playbackRate: 1,
        serverTimestamp: now,
        controllerId: 'demo-host-kian',
        sequenceNumber: 4,
        lastEventType: 'PLAY',
      },
      participants: makeParticipants('Kian Haddad', 'demo-host-kian', 2),
      activityFeed: [],
    },
    {
      id: 'room-exp-1104',
      code: expiredCode,
      inviteToken: expiredToken,
      inviteUrl: buildWatchPartyInviteLink(expiredCode, expiredToken),
      name: 'Interstellar Midnight Replay',
      mediaId: interstellar.id,
      status: 'ended',
      hostId: 'demo-host-nina',
      hostName: 'Nina Laurent',
      createdAt: now - 48 * 3600_000,
      updatedAt: now - 36 * 3600_000,
      expiresAt: now - 12 * 3600_000,
      settings: {
        privacy: 'invite-only',
        maxCapacity: 6,
        controlMode: 'host-only',
        chatEnabled: true,
        allowParticipantInvites: false,
        restrictNewJoins: true,
        transferHostOnPermanentLeave: true,
        countdownSoundEnabled: true,
        simulationDemoEnabled: false,
      },
      playback: {
        positionSeconds: 0,
        isPlaying: false,
        playbackRate: 1,
        serverTimestamp: now - 36 * 3600_000,
        controllerId: 'demo-host-nina',
        sequenceNumber: 1,
        lastEventType: 'PLAYBACK_ENDED',
      },
      participants: makeParticipants('Nina Laurent', 'demo-host-nina', 1),
      activityFeed: [],
    },
  ];
};

export const INITIAL_DEMO_INVITATIONS = (): WatchPartyInvitation[] => {
  const now = Date.now();
  const dune = CATALOG.find((m) => m.id === 'dune-part-two') ?? CATALOG[0];
  const severance = CATALOG.find((m) => m.id === 'severance') ?? CATALOG[1] ?? CATALOG[0];

  return [
    {
      id: 'inv-dune-7421',
      roomId: 'room-dune-7421',
      roomName: 'Friday IMAX Screening · Dune: Part Two',
      code: 'FNZ-7421',
      inviteToken: 'tok_DUNE2SCREENING',
      mediaId: dune.id,
      hostName: 'Sara Rahimi',
      participantCount: 3,
      maxCapacity: 8,
      status: 'playing',
      expiresAt: now + 6 * 3600_000,
      createdAt: now - 18 * 60_000,
    },
    {
      id: 'inv-sev-8814',
      roomId: 'room-sev-8814',
      roomName: 'Severance Marathon · Episode 1',
      code: 'FNZ-8814',
      inviteToken: 'tok_LUMONSEVERANCE',
      mediaId: severance.id,
      episodeId: severance.seasons?.[0]?.episodes?.[0]?.id,
      seasonNumber: severance.seasons?.[0]?.seasonNumber ?? 1,
      hostName: 'Omar Tariq',
      participantCount: 2,
      maxCapacity: 6,
      status: 'lobby',
      expiresAt: now + 5 * 3600_000,
      createdAt: now - 9 * 60_000,
    },
  ];
};

export const INITIAL_DEMO_HISTORY = (): WatchPartyHistoryEntry[] => {
  const now = Date.now();
  const darkKnight = CATALOG.find((m) => m.id === 'the-dark-knight') ?? CATALOG[0];
  const dune = CATALOG.find((m) => m.id === 'dune-part-two') ?? CATALOG[0];

  return [
    {
      roomId: 'room-dune-7421',
      roomName: 'Friday IMAX Screening · Dune: Part Two',
      code: 'FNZ-7421',
      mediaId: dune.id,
      hostName: 'Sara Rahimi',
      joinedAt: now - 3 * 3600_000,
      participantCount: 3,
      status: 'playing',
    },
    {
      roomId: 'room-hist-past-1',
      roomName: 'Nolan Nocturne · The Dark Knight',
      code: 'FNZ-3310',
      mediaId: darkKnight.id,
      hostName: 'Layla Al-Mansoor',
      joinedAt: now - 2 * 24 * 3600_000,
      participantCount: 4,
      status: 'ended',
    },
  ];
};

export const INITIAL_DEMO_CHAT = (roomId: string, hostName: string, hostId: string): WatchPartyChatMessage[] => {
  const now = Date.now();
  return [
    {
      id: `${roomId}-sys-1`,
      roomId,
      senderId: 'system',
      senderName: 'FENZO Cinema Sync',
      senderRole: 'system',
      content: 'Theater room initialized. Frame-accurate synchronization is ready.',
      timestamp: now - 9 * 60_000,
      reactions: {},
    },
    {
      id: `${roomId}-msg-1`,
      roomId,
      senderId: hostId,
      senderName: hostName,
      senderRole: 'host',
      content: 'Welcome everyone! Grab your headphones — subtitles and 4K quality can be adjusted anytime without affecting anyone else.',
      timestamp: now - 4 * 60_000,
      reactions: { '🔥': ['demo-sara'] },
    },
    {
      id: `${roomId}-msg-2`,
      roomId,
      senderId: 'demo-sara',
      senderName: 'Sara Rahimi',
      senderRole: 'participant',
      content: 'The sound design in the opening sequence is incredible!',
      timestamp: now - 95_000,
      reactions: { '❤️': [hostId] },
    },
  ];
};

export const SIMULATED_SCENE_COMMENTS = [
  'That cinematography shot right there gave me chills.',
  'Notice the score motif returning from the first act!',
  'Perfectly synced on my screen — zero stutter.',
  'Wait until this next dialogue scene, the lighting shifts completely.',
  'This frame belongs in a museum.',
];
