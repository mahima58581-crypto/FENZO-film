import { Language, LocalizedText } from '../../../types/streaming';

export interface WatchPartyCopy {
  common: {
    brandTag: string;
    watchTogether: string;
    watchTogetherSubtitle: string;
    createRoom: string;
    joinRoom: string;
    close: string;
    back: string;
    cancel: string;
    save: string;
    hostBadge: string;
    youBadge: string;
    online: string;
    offline: string;
    reconnecting: string;
    ready: string;
    notReady: string;
    seatsAvailable: string;
    participantsLabel: string;
    demoNoticeBadge: string;
    demoNoticeDetail: string;
  };
  hub: {
    heroEyebrow: string;
    heroTitle: string;
    heroHeadlineLine1: string;
    heroHeadlineLine2: string;
    heroSubtitle: string;
    heroCreateCta: string;
    heroExploreSessionsCta: string;
    heroSyncBadge: string;
    heroLivePreviewCaption: string;
    activeSessionBanner: string;
    returnToRoom: string;
    invitationsTitle: string;
    invitationsEmpty: string;
    recentRoomsTitle: string;
    recentRoomsEmpty: string;
    featuredTitlesTitle: string;
    featuredTitlesSubtitle: string;
    acceptInvite: string;
    previewRoom: string;
    rejoinRoom: string;
    startWithMovie: string;
    expiredBadge: string;
    fullBadge: string;
    yourIdLabel: string;
    idCopied: string;
    quickSetupTitle: string;
    step1Title: string;
    step2Title: string;
    step3Title: string;
    searchMediaPlaceholder: string;
    allMedia: string;
    moviesOnly: string;
    seriesOnly: string;
    movieBadge: string;
    seriesBadge: string;
    selectedPreviewBadge: string;
    clearSelectionCta: string;
    noSelectedMovieTitle: string;
    noSelectedMovieBody: string;
    inviteIdPlaceholder: string;
    addIdCta: string;
    quickFriendsHint: string;
    invitedFriendsEmptyTitle: string;
    invitedFriendsEmptyBody: string;
    launchWithInvitesCta: string;
    launchSoloCta: string;
    acceptAndWatch: string;
    declineInvite: string;
    invitedToLabel: string;
    pendingStatus: string;
    acceptedStatus: string;
    noMediaMatches: string;
    noMediaMatchesHint: string;
    resetSearchCta: string;
    sessionsSectionTitle: string;
    sessionsSectionSubtitle: string;
  };
  create: {
    title: string;
    subtitle: string;
    roomNameLabel: string;
    roomNamePlaceholder: string;
    selectedTitleLabel: string;
    episodeLabel: string;
    privacyLabel: string;
    privacyPrivate: string;
    privacyPrivateDesc: string;
    privacyInviteOnly: string;
    privacyInviteOnlyDesc: string;
    capacityLabel: string;
    capacityUnit: string;
    controlModeLabel: string;
    hostOnlyLabel: string;
    hostOnlyDesc: string;
    sharedControlsLabel: string;
    sharedControlsDesc: string;
    chatAvailabilityLabel: string;
    invitePermissionsLabel: string;
    enabled: string;
    disabled: string;
    tokenPreviewLabel: string;
    submitCta: string;
    creatingCta: string;
    validationNameRequired: string;
    validationMovieUnavailable: string;
  };
  join: {
    title: string;
    subtitle: string;
    inputLabel: string;
    inputPlaceholder: string;
    validateCta: string;
    validatingCta: string;
    joinNowCta: string;
    joiningCta: string;
    quickTestLabel: string;
    previewTitle: string;
    hostedBy: string;
    roomStatusLabel: string;
    seatsLabel: string;
    participantsPreview: string;
    statusLabels: {
      lobby: string;
      countdown: string;
      playing: string;
      paused: string;
      ended: string;
    };
    errors: {
      invalid_input: string;
      not_found: string;
      expired: string;
      full: string;
      unavailable: string;
      unauthorized: string;
    };
  };
  lobby: {
    waitingRoomBadge: string;
    hostedBy: string;
    participantsHeading: string;
    activityHeading: string;
    readyToggleReady: string;
    readyToggleMark: string;
    inviteFriends: string;
    copyInviteLink: string;
    copiedLink: string;
    roomSettings: string;
    leaveRoom: string;
    startWatching: string;
    waitingForHost: string;
    countdownSubtitle: string;
    countdownPlayWord: string;
    countdownSoundOn: string;
    countdownSoundOff: string;
  };
  cinema: {
    liveSyncLabel: string;
    syncingRateLabel: string;
    reconnectingLabel: string;
    driftLabel: string;
    hostControlsNotice: string;
    sharedControlsNotice: string;
    unauthorizedControlToast: string;
    collapseChat: string;
    expandChat: string;
    tabChat: string;
    tabParticipants: string;
    tabInfo: string;
    episodesButton: string;
    subtitlesLabel: string;
    audioLabel: string;
    qualityLabel: string;
    simulateDrop: string;
    reconnectNow: string;
    leaveRoom: string;
    syncPlaybackNow: string;
    endedBanner: string;
    hostReconnectingNotice: string;
    syncStates: {
      synced: string;
      connecting: string;
      reconnecting: string;
      outOfSync: string;
    };
    privacyLabels: {
      private: string;
      'invite-only': string;
      public: string;
    };
    requestControl: string;
    controlRequested: string;
    grantControl: string;
    requestControlMessage: string;
    outOfSyncBanner: string;
    backToSyncCta: string;
    hostMenuLabel: string;
    leaveConfirmTitle: string;
    leaveConfirmBody: string;
    endConfirmTitle: string;
    endConfirmBody: string;
    confirmLeave: string;
    confirmEnd: string;
    membersLabel: string;
    inviteShort: string;
    settingsLabel: string;
    fullscreenLabel: string;
  };
  chat: {
    title: string;
    disabledBanner: string;
    mutedBanner: string;
    inputPlaceholder: string;
    send: string;
    spoilerToggle: string;
    spoilerWarning: string;
    revealSpoiler: string;
    hideSpoiler: string;
    replyingTo: string;
    cancelReply: string;
    reply: string;
    deleteMessage: string;
    deletedPlaceholder: string;
    reportMessage: string;
    blockUser: string;
    blockedNotice: string;
    unblockAll: string;
    typingSuffix: string;
    jumpToLatest: string;
    emojiTitle: string;
    emptyState: string;
  };
  reactions: {
    rateLimited: string;
    items: {
      love: string;
      funny: string;
      surprised: string;
      sad: string;
      amazing: string;
      applause: string;
    };
  };
  participants: {
    title: string;
    onlineCount: string;
    muteChat: string;
    unmuteChat: string;
    transferHost: string;
    removeUser: string;
    endRoom: string;
    restrictAccessOn: string;
    restrictAccessOff: string;
    connectionLabels: {
      excellent: string;
      good: string;
      fair: string;
      reconnecting: string;
    };
    mutedLabel: string;
  };
  invite: {
    title: string;
    roomCodeLabel: string;
    inviteLinkLabel: string;
    copyCode: string;
    copyLink: string;
    copiedFeedback: string;
    quickInviteTitle: string;
    sendInvite: string;
    inviteSent: string;
    disabledNotice: string;
    byIdTitle: string;
    byIdPlaceholder: string;
    sendInviteBtn: string;
    sentInvitesTitle: string;
    simulateFriendAccept: string;
    changeTitleCta: string;
  };
  settings: {
    title: string;
    subtitle: string;
    privacySection: string;
    controlsSection: string;
    experienceSection: string;
    simulationSection: string;
    simulationToggleLabel: string;
    simulationToggleDesc: string;
    countdownSoundLabel: string;
    restrictJoinLabel: string;
    transferOnLeaveLabel: string;
    architectureNoteTitle: string;
    architectureNoteBody: string;
    endRoomDanger: string;
  };
}

export const WATCH_PARTY_COPY: Record<Language, WatchPartyCopy> = {
  en: {
    common: {
      brandTag: 'FENZO WATCH PARTY',
      watchTogether: 'Watch Together',
      watchTogetherSubtitle: 'Synchronized private cinema with live chat & reactions',
      createRoom: 'Create Room',
      joinRoom: 'Join Room',
      close: 'Close',
      back: 'Back',
      cancel: 'Cancel',
      save: 'Save Changes',
      hostBadge: 'Host',
      youBadge: 'You',
      online: 'Online',
      offline: 'Offline',
      reconnecting: 'Reconnecting',
      ready: 'Ready',
      notReady: 'Getting Ready',
      seatsAvailable: 'seats open',
      participantsLabel: 'Viewers',
      demoNoticeBadge: 'Stage 1 Preview · Local Sync & Simulation',
      demoNoticeDetail:
        'Playback sync, chat, and co-viewer presence run locally via browser state & BroadcastChannel while awaiting NestJS + Socket.IO integration.',
    },
    hub: {
      heroEyebrow: 'FENZO CINEMATIC SOCIAL',
      heroTitle: 'Watch together. Experience every scene as one.',
      heroHeadlineLine1: 'Watch together.',
      heroHeadlineLine2: 'Experience every scene in sync.',
      heroSubtitle:
        'Curate a private theater room for any FENZO title, invite your circle with a verified token, and share every reaction frame by frame.',
      heroCreateCta: 'Create Watch Party',
      heroExploreSessionsCta: 'Explore Previous Sessions',
      heroSyncBadge: 'Frame-Locked Theater Sync',
      heroLivePreviewCaption: 'Private Screening Lounge · Real-Time Co-Watching',
      activeSessionBanner: 'Active Watch Party Session',
      returnToRoom: 'Return to Cinema Room',
      invitationsTitle: 'Watch Party Invitations',
      invitationsEmpty: 'No pending invitations right now. Enter a room code or launch your own screening.',
      recentRoomsTitle: 'Recently Watched',
      recentRoomsEmpty: 'Your recent screenings will appear here once you host or join a Watch Party.',
      featuredTitlesTitle: 'Start a Room Immediately',
      featuredTitlesSubtitle: 'Select any streamable movie or series to configure a private screening room.',
      acceptInvite: 'Preview & Join',
      previewRoom: 'Inspect Room',
      rejoinRoom: 'Rejoin Room',
      startWithMovie: 'Host Screening',
      expiredBadge: 'Expired',
      fullBadge: 'Full',
      yourIdLabel: 'Viewer ID',
      idCopied: 'ID Copied',
      quickSetupTitle: 'Configure Your Private Screening',
      step1Title: '1. Discover & Select Title',
      step2Title: '2. Invite Friends',
      step3Title: '3. Room Configuration',
      searchMediaPlaceholder: 'Search movies or series by title...',
      allMedia: 'All',
      moviesOnly: 'Movies',
      seriesOnly: 'Series',
      movieBadge: 'Movie',
      seriesBadge: 'Series',
      selectedPreviewBadge: 'Now Selected for Screening',
      clearSelectionCta: 'Clear Selection',
      noSelectedMovieTitle: 'No Title Selected Yet',
      noSelectedMovieBody: 'Pick a movie or series from the discovery showcase above to prepare your private theater.',
      inviteIdPlaceholder: 'Enter friend ID or handle (e.g. @sara.cinema)',
      addIdCta: 'Add',
      quickFriendsHint: 'Suggested viewers:',
      invitedFriendsEmptyTitle: 'No Friends Invited Yet',
      invitedFriendsEmptyBody: 'Add a viewer handle above or tap a suggested friend to send private room invitations.',
      launchWithInvitesCta: 'Create Room & Start Watching',
      launchSoloCta: 'Create Room & Start Watching',
      acceptAndWatch: 'Accept & Watch',
      declineInvite: 'Decline',
      invitedToLabel: 'To:',
      pendingStatus: 'Pending',
      acceptedStatus: 'Accepted',
      noMediaMatches: 'No Matching Titles Found',
      noMediaMatchesHint: 'Try another title keyword or reset the content filter.',
      resetSearchCta: 'Reset Filters',
      sessionsSectionTitle: 'Social Screening Activity',
      sessionsSectionSubtitle: 'Pending invitations and your recent theater sessions',
    },
    create: {
      title: 'Create Watch Party',
      subtitle: 'Configure your private cinema room, viewer capacity, and playback permissions.',
      roomNameLabel: 'Room Name',
      roomNamePlaceholder: 'e.g., Friday Night Dune Screening',
      selectedTitleLabel: 'Selected Screening',
      episodeLabel: 'Select Episode',
      privacyLabel: 'Room Privacy',
      privacyPrivate: 'Private Room',
      privacyPrivateDesc: 'Accessible via verified room code & host approval',
      privacyInviteOnly: 'Invite Only',
      privacyInviteOnlyDesc: 'Restricted strictly to tokenized invitations',
      capacityLabel: 'Max Participants',
      capacityUnit: 'seats',
      controlModeLabel: 'Playback Authority',
      hostOnlyLabel: 'Host Only',
      hostOnlyDesc: 'Only the host can play, pause, seek, or switch episodes',
      sharedControlsLabel: 'Shared Controls',
      sharedControlsDesc: 'Verified room viewers may also control shared playback',
      chatAvailabilityLabel: 'Live Group Chat',
      invitePermissionsLabel: 'Participant Invites',
      enabled: 'Enabled',
      disabled: 'Disabled',
      tokenPreviewLabel: 'Generated Room ID & Token',
      submitCta: 'Create Watch Room',
      creatingCta: 'Preparing Theater…',
      validationNameRequired: 'Please enter a room name before creating.',
      validationMovieUnavailable: 'This title is not available for co-watching.',
    },
    join: {
      title: 'Join Watch Party',
      subtitle: 'Enter an invitation code or paste a FENZO Watch Party link to inspect room availability.',
      inputLabel: 'Invitation Code or Link',
      inputPlaceholder: 'FNZ-7421 or https://fenzo.tv/watch-party/FNZ-7421?token=...',
      validateCta: 'Check Room',
      validatingCta: 'Validating…',
      joinNowCta: 'Enter Screening',
      joiningCta: 'Synchronizing…',
      quickTestLabel: 'Demo test scenarios',
      previewTitle: 'Verified Screening Room',
      hostedBy: 'Hosted by',
      roomStatusLabel: 'Status',
      seatsLabel: 'Available Seats',
      participantsPreview: 'Active Viewers',
      statusLabels: {
        lobby: 'Waiting in Lobby',
        countdown: 'Starting Soon',
        playing: 'Now Playing',
        paused: 'Paused',
        ended: 'Screening Ended',
      },
      errors: {
        invalid_input: 'Enter a valid room code (e.g. FNZ-7421) or Watch Party invitation URL.',
        not_found: 'No Watch Party room matched this code or invitation token.',
        expired: 'This invitation has expired and can no longer accept viewers.',
        full: 'This cinema room is already at maximum participant capacity.',
        unavailable: 'This title is currently unavailable in your region or licensing tier.',
        unauthorized: 'Access denied: invalid invitation token or host restricted room entry.',
      },
    },
    lobby: {
      waitingRoomBadge: 'Screening Waiting Room',
      hostedBy: 'Host',
      participantsHeading: 'Cinema Lounge Viewers',
      activityHeading: 'Room Activity',
      readyToggleReady: 'Ready to Watch',
      readyToggleMark: 'Mark as Ready',
      inviteFriends: 'Invite Friends',
      copyInviteLink: 'Copy Invite Link',
      copiedLink: 'Invite Link Copied',
      roomSettings: 'Room Settings',
      leaveRoom: 'Leave Room',
      startWatching: 'Start Watching',
      waitingForHost: 'Waiting for host to begin screening…',
      countdownSubtitle: 'Synchronizing theater playback across all viewers',
      countdownPlayWord: 'PLAY',
      countdownSoundOn: 'Countdown Chime On',
      countdownSoundOff: 'Countdown Chime Muted',
    },
    cinema: {
      liveSyncLabel: 'In Sync',
      syncingRateLabel: 'Calibrating Sync',
      reconnectingLabel: 'Reconnecting…',
      driftLabel: 'Drift',
      hostControlsNotice: 'Host Only Control',
      sharedControlsNotice: 'Shared Control',
      unauthorizedControlToast: 'Host Only mode is active — only the host can control playback.',
      collapseChat: 'Theater Focus',
      expandChat: 'Show Chat',
      tabChat: 'Live Chat',
      tabParticipants: 'Viewers',
      tabInfo: 'Room Info',
      episodesButton: 'Episodes',
      subtitlesLabel: 'Subtitles',
      audioLabel: 'Audio',
      qualityLabel: 'Quality',
      simulateDrop: 'Test Reconnect',
      reconnectNow: 'Sync Now',
      leaveRoom: 'Leave Room',
      syncPlaybackNow: 'Resync Frame',
      endedBanner: 'Screening completed. The host can replay or select the next episode.',
      hostReconnectingNotice: 'Host connection interrupted — room preserved while reconnecting.',
      syncStates: {
        synced: 'Synced',
        connecting: 'Connecting',
        reconnecting: 'Reconnecting',
        outOfSync: 'Out of Sync',
      },
      privacyLabels: {
        private: 'Private',
        'invite-only': 'Private',
        public: 'Public',
      },
      requestControl: 'Request Control',
      controlRequested: 'Control Requested',
      grantControl: 'Allow All Control',
      requestControlMessage: 'requested playback control',
      outOfSyncBanner: 'Playback is slightly out of sync with the room.',
      backToSyncCta: 'Sync Now',
      hostMenuLabel: 'Host Controls',
      leaveConfirmTitle: 'Leave Watch Party?',
      leaveConfirmBody: 'You will exit the screening room. You can rejoin later with the invite link.',
      endConfirmTitle: 'End Session for Everyone?',
      endConfirmBody: 'Playback will stop and the screening room will be closed for all members.',
      confirmLeave: 'Leave Room',
      confirmEnd: 'End Session',
      membersLabel: 'Members',
      inviteShort: 'Invite',
      settingsLabel: 'Settings',
      fullscreenLabel: 'Fullscreen',
    },
    chat: {
      title: 'Live Room Chat',
      disabledBanner: 'Live chat has been paused by the host.',
      mutedBanner: 'You have been muted in chat by the host.',
      inputPlaceholder: 'Message viewers in this screening…',
      send: 'Send',
      spoilerToggle: 'Spoiler',
      spoilerWarning: 'Spoiler-protected message',
      revealSpoiler: 'Reveal Spoiler',
      hideSpoiler: 'Hide',
      replyingTo: 'Replying to',
      cancelReply: 'Cancel',
      reply: 'Reply',
      deleteMessage: 'Delete',
      deletedPlaceholder: 'Message removed by moderation',
      reportMessage: 'Report',
      blockUser: 'Block User',
      blockedNotice: 'Messages from blocked viewers are hidden.',
      unblockAll: 'Unblock',
      typingSuffix: 'is typing…',
      jumpToLatest: 'Latest messages',
      emojiTitle: 'Insert reaction',
      emptyState: 'Say hello to your co-watchers before the lights dim.',
    },
    reactions: {
      rateLimited: 'Hold on — reactions are briefly rate-limited.',
      items: {
        love: 'Love',
        funny: 'Funny',
        surprised: 'Surprised',
        sad: 'Sad',
        amazing: 'Amazing',
        applause: 'Applause',
      },
    },
    participants: {
      title: 'Participants & Host Controls',
      onlineCount: 'online',
      muteChat: 'Mute in Chat',
      unmuteChat: 'Unmute Chat',
      transferHost: 'Make Host',
      removeUser: 'Remove',
      endRoom: 'End Room for All',
      restrictAccessOn: 'Lock Room Entry',
      restrictAccessOff: 'Unlock Room Entry',
      connectionLabels: {
        excellent: 'Excellent',
        good: 'Stable',
        fair: 'Fair',
        reconnecting: 'Reconnecting',
      },
      mutedLabel: 'Chat Muted',
    },
    invite: {
      title: 'Invite Friends to Screening',
      roomCodeLabel: 'Room Code',
      inviteLinkLabel: 'Direct Invitation Link',
      copyCode: 'Copy Code',
      copyLink: 'Copy Link',
      copiedFeedback: 'Copied to clipboard',
      quickInviteTitle: 'Notify Friends on FENZO',
      sendInvite: 'Send Invite',
      inviteSent: 'Invited',
      disabledNotice: 'Only the host can send new invitations for this room.',
      byIdTitle: 'Invite by User ID',
      byIdPlaceholder: 'Enter friend ID (e.g. @ali_99)',
      sendInviteBtn: 'Send Invite',
      sentInvitesTitle: 'Sent Invitations',
      simulateFriendAccept: 'Accept (Demo)',
      changeTitleCta: 'Change Movie / Series',
    },
    settings: {
      title: 'Room & Sync Settings',
      subtitle: 'Manage screening permissions, moderation rules, and preview simulation controls.',
      privacySection: 'Privacy & Capacity',
      controlsSection: 'Playback & Chat Permissions',
      experienceSection: 'Theater Preferences',
      simulationSection: 'Stage 1 Frontend Simulation',
      simulationToggleLabel: 'Simulated Co-Viewer Activity',
      simulationToggleDesc:
        'Generates sample live chat replies and scene reactions locally for single-user testing.',
      countdownSoundLabel: '3-2-1 Countdown Audio Chime',
      restrictJoinLabel: 'Lock Room Against New Joins',
      transferOnLeaveLabel: 'Auto-Transfer Host on Permanent Leave',
      architectureNoteTitle: 'Stage 2 Real-Time Architecture Ready',
      architectureNoteBody:
        'Service contracts are isolated for NestJS + Socket.IO room coordination, PostgreSQL persistence, and Redis presence without proxying video streams.',
      endRoomDanger: 'End Watch Party',
    },
  },
  fa: {
    common: {
      brandTag: 'تماشای گروهی FENZO',
      watchTogether: 'تماشای هم‌زمان',
      watchTogetherSubtitle: 'سالن سینمای خصوصی همگام‌سازی‌شده با گفت‌وگوی زنده',
      createRoom: 'ساخت سالن',
      joinRoom: 'ورود به سالن',
      close: 'بستن',
      back: 'بازگشت',
      cancel: 'انصراف',
      save: 'ذخیره تغییرات',
      hostBadge: 'میزبان',
      youBadge: 'شما',
      online: 'آنلاین',
      offline: 'آفلاین',
      reconnecting: 'در حال اتصال مجدد',
      ready: 'آماده',
      notReady: 'در انتظار آمادگی',
      seatsAvailable: 'ظرفیت خالی',
      participantsLabel: 'تماشاگران',
      demoNoticeBadge: 'فاز ۱ · همگام‌سازی و شبیه‌سازی محلی',
      demoNoticeDetail:
        'پخش هم‌زمان، چت زنده و وضعیت کاربران فعلاً روی کلاینت و BroadcastChannel اجرا می‌شوند و آماده اتصال به NestJS و Socket.IO هستند.',
    },
    hub: {
      heroEyebrow: 'تجربه سینمای اجتماعی FENZO',
      heroTitle: 'باهم تماشا کنید. هر سکانس را همزمان تجربه کنید.',
      heroHeadlineLine1: 'باهم تماشا کنید.',
      heroHeadlineLine2: 'هر سکانس را همزمان تجربه کنید.',
      heroSubtitle:
        'سالن سینمای خصوصی خود را با پخش کاملاً همگام بسازید، دوستانتان را با دعوت‌نامه امن به اکران بیاورید و هر لحظه را در کنار هم تجربه کنید.',
      heroCreateCta: 'ساخت اتاق تماشا',
      heroExploreSessionsCta: 'مشاهده جلسات قبلی',
      heroSyncBadge: 'همگام‌سازی فریم‌به‌فریم زنده',
      heroLivePreviewCaption: 'سالن اکران خصوصی · تماشای همزمان با دوستان',
      activeSessionBanner: 'سالن فعال شما',
      returnToRoom: 'بازگشت به سالن سینما',
      invitationsTitle: 'دعوت‌نامه‌ها و جلسات قبلی',
      invitationsEmpty: 'در حال حاضر دعوت‌نامه‌ای ندارید. کد سالن را وارد کنید یا اولین اکران خصوصی خودتان را بسازید.',
      recentRoomsTitle: 'تازه‌تماشاشده‌ها',
      recentRoomsEmpty: 'پس از میزبانی یا ورود به اولین سالن، فهرست تماشای گروهی شما اینجا ثبت می‌شود.',
      featuredTitlesTitle: 'شروع سریع اکران گروهی',
      featuredTitlesSubtitle: 'یک فیلم یا سریال را انتخاب کنید تا سالن خصوصی شما ساخته شود.',
      acceptInvite: 'بررسی و ورود',
      previewRoom: 'مشاهده جزئیات',
      rejoinRoom: 'ورود مجدد',
      startWithMovie: 'ساخت سالن با این اثر',
      expiredBadge: 'منقضی‌شده',
      fullBadge: 'تکمیل',
      yourIdLabel: 'آیدی شما',
      idCopied: 'آیدی کپی شد',
      quickSetupTitle: 'طراحی سالن خصوصی شما',
      step1Title: '۱. کشف و انتخاب فیلم یا سریال',
      step2Title: '۲. دعوت از دوستان',
      step3Title: '۳. تنظیمات سالن نمایش',
      searchMediaPlaceholder: 'جستجوی عنوان فیلم یا سریال...',
      allMedia: 'همه',
      moviesOnly: 'فیلم‌ها',
      seriesOnly: 'سریال‌ها',
      movieBadge: 'فیلم',
      seriesBadge: 'سریال',
      selectedPreviewBadge: 'عنوان انتخاب‌شده برای اکران',
      clearSelectionCta: 'لغو انتخاب',
      noSelectedMovieTitle: 'هنوز فیلم یا سریالی انتخاب نشده',
      noSelectedMovieBody: 'یکی از آثار بخش بالا را انتخاب کنید تا جزئیات اکران و تنظیمات سالن آماده شود.',
      inviteIdPlaceholder: 'آیدی دوست خود را بنویسید (مثلاً @sara.cinema)',
      addIdCta: 'افزودن',
      quickFriendsHint: 'پیشنهاد سریع دوستان:',
      invitedFriendsEmptyTitle: 'هنوز دوستی دعوت نشده است',
      invitedFriendsEmptyBody: 'آیدی دوستانتان را وارد کنید یا از پیشنهادهای سریع بالا برای ارسال دعوت‌نامه انتخاب کنید.',
      launchWithInvitesCta: 'ساخت اتاق و شروع تماشا',
      launchSoloCta: 'ساخت اتاق و شروع تماشا',
      acceptAndWatch: 'قبول و تماشا',
      declineInvite: 'رد دعوت',
      invitedToLabel: 'برای:',
      pendingStatus: 'در انتظار قبول',
      acceptedStatus: 'قبول شد',
      noMediaMatches: 'نتیجه‌ای برای جستجوی شما پیدا نشد',
      noMediaMatchesHint: 'عبارت دیگری را امتحان کنید یا فیلتر فیلم و سریال را بازنشانی نمایید.',
      resetSearchCta: 'نمایش همه آثار',
      sessionsSectionTitle: 'فعالیت‌ها و سالن‌های شما',
      sessionsSectionSubtitle: 'دعوت‌نامه‌های دریافتی و سابقه تماشای گروهی',
    },
    create: {
      title: 'ساخت سالن تماشای هم‌زمان',
      subtitle: 'نام سالن، حریم خصوصی، ظرفیت و سطح دسترسی کنترل پخش را تنظیم کنید.',
      roomNameLabel: 'نام سالن',
      roomNamePlaceholder: 'مثلاً: اکران شبانه تل‌ماسه',
      selectedTitleLabel: 'اثر انتخاب‌شده',
      episodeLabel: 'انتخاب قسمت',
      privacyLabel: 'حریم خصوصی سالن',
      privacyPrivate: 'سالن خصوصی',
      privacyPrivateDesc: 'ورود با کد سالن و تایید دسترسی',
      privacyInviteOnly: 'فقط با دعوت‌نامه',
      privacyInviteOnlyDesc: 'محدود به لینک و توکن اختصاصی دعوت',
      capacityLabel: 'حداکثر ظرفیت',
      capacityUnit: 'نفر',
      controlModeLabel: 'مدیریت کنترل پخش',
      hostOnlyLabel: 'فقط میزبان',
      hostOnlyDesc: 'تنها میزبان می‌تواند پخش، توقف، جابه‌جایی زمان یا تغییر قسمت انجام دهد',
      sharedControlsLabel: 'کنترل مشترک',
      sharedControlsDesc: 'تمام اعضای تاییدشده سالن امکان کنترل پخش را دارند',
      chatAvailabilityLabel: 'گفت‌وگوی زنده سالن',
      invitePermissionsLabel: 'اجازه دعوت توسط مهمانان',
      enabled: 'فعال',
      disabled: 'غیرفعال',
      tokenPreviewLabel: 'شناسه سالن و توکن امن',
      submitCta: 'ساخت سالن سینما',
      creatingCta: 'در حال آماده‌سازی سالن…',
      validationNameRequired: 'لطفاً نام سالن را وارد کنید.',
      validationMovieUnavailable: 'این عنوان برای تماشای گروهی در دسترس نیست.',
    },
    join: {
      title: 'ورود به سالن تماشای گروهی',
      subtitle: 'کد سالن یا لینک دعوت FENZO را وارد کنید تا پیش‌نمایش و وضعیت صندلی‌ها نمایش داده شود.',
      inputLabel: 'کد دعوت یا لینک سالن',
      inputPlaceholder: 'FNZ-7421 یا لینک دعوت کامل',
      validateCta: 'بررسی سالن',
      validatingCta: 'در حال اعتبارسنجی…',
      joinNowCta: 'ورود به سالن',
      joiningCta: 'در حال همگام‌سازی…',
      quickTestLabel: 'سناریوهای آماده بررسی',
      previewTitle: 'اطلاعات سالن تاییدشده',
      hostedBy: 'میزبان:',
      roomStatusLabel: 'وضعیت',
      seatsLabel: 'صندلی‌های خالی',
      participantsPreview: 'تماشاگران حاضر',
      statusLabels: {
        lobby: 'در لابی انتظار',
        countdown: 'در آستانه شروع',
        playing: 'در حال پخش',
        paused: 'متوقف‌شده',
        ended: 'پایان‌یافته',
      },
      errors: {
        invalid_input: 'لطفاً یک کد سالن معتبر (مثل FNZ-7421) یا لینک دعوت وارد کنید.',
        not_found: 'هیچ سالنی با این کد یا توکن پیدا نشد.',
        expired: 'مهلت این دعوت‌نامه به پایان رسیده است.',
        full: 'ظرفیت این سالن تکمیل شده است.',
        unavailable: 'این اثر در اشتراک یا منطقه فعلی شما قابل پخش نیست.',
        unauthorized: 'دسترسی غیرمجاز: توکن نامعتبر است یا ورود به سالن محدود شده است.',
      },
    },
    lobby: {
      waitingRoomBadge: 'لابی انتظار اکران',
      hostedBy: 'میزبان',
      participantsHeading: 'حاضرین در سالن',
      activityHeading: 'رویدادهای سالن',
      readyToggleReady: 'آماده تماشا',
      readyToggleMark: 'اعلام آمادگی',
      inviteFriends: 'دعوت از دوستان',
      copyInviteLink: 'کپی لینک دعوت',
      copiedLink: 'لینک دعوت کپی شد',
      roomSettings: 'تنظیمات سالن',
      leaveRoom: 'خروج از سالن',
      startWatching: 'شروع پخش هم‌زمان',
      waitingForHost: 'در انتظار شروع پخش توسط میزبان…',
      countdownSubtitle: 'در حال همگام‌سازی تصویر و صدا برای همه تماشاگران',
      countdownPlayWord: 'پخش',
      countdownSoundOn: 'صدای شمارش معکوس فعال',
      countdownSoundOff: 'صدای شمارش معکوس بی‌صدا',
    },
    cinema: {
      liveSyncLabel: 'همگام',
      syncingRateLabel: 'تنظیم ظریف زمان',
      reconnectingLabel: 'در حال اتصال مجدد…',
      driftLabel: 'اختلاف',
      hostControlsNotice: 'کنترل فقط میزبان',
      sharedControlsNotice: 'کنترل مشترک',
      unauthorizedControlToast: 'حالت کنترل میزبان فعال است؛ تنها میزبان می‌تواند پخش را کنترل کند.',
      collapseChat: 'نمای تمرکز سینما',
      expandChat: 'نمایش چت',
      tabChat: 'چت زنده',
      tabParticipants: 'حاضرین',
      tabInfo: 'اطلاعات سالن',
      episodesButton: 'قسمت‌ها',
      subtitlesLabel: 'زیرنویس',
      audioLabel: 'صدا',
      qualityLabel: 'کیفیت',
      simulateDrop: 'تست قطع و وصل',
      reconnectNow: 'همگام‌سازی فوری',
      leaveRoom: 'خروج از سالن',
      syncPlaybackNow: 'همگام‌سازی لحظه',
      endedBanner: 'پخش به پایان رسید. میزبان می‌تواند دوباره پخش کند یا قسمت بعد را انتخاب نماید.',
      hostReconnectingNotice: 'اتصال میزبان موقتاً قطع شد — سالن تا اتصال مجدد حفظ می‌شود.',
      syncStates: {
        synced: 'همگام',
        connecting: 'در حال اتصال',
        reconnecting: 'اتصال مجدد',
        outOfSync: 'خارج از همگامی',
      },
      privacyLabels: {
        private: 'خصوصی',
        'invite-only': 'خصوصی',
        public: 'عمومی',
      },
      requestControl: 'درخواست کنترل پخش',
      controlRequested: 'درخواست ارسال شد',
      grantControl: 'اجازه کنترل به اعضا',
      requestControlMessage: 'درخواست کنترل پخش داد',
      outOfSyncBanner: 'زمان پخش شما با سالن اختلاف دارد.',
      backToSyncCta: 'بازگشت به همگامی',
      hostMenuLabel: 'مدیریت میزبان',
      leaveConfirmTitle: 'خروج از اتاق تماشا؟',
      leaveConfirmBody: 'با خروج، پخش برای شما متوقف می‌شود و می‌توانید با کد دعوت دوباره برگردید.',
      endConfirmTitle: 'پایان جلسه برای همه؟',
      endConfirmBody: 'پخش متوقف شده و این اتاق تماشا برای تمامی اعضا بسته می‌شود.',
      confirmLeave: 'خروج از اتاق',
      confirmEnd: 'پایان جلسه',
      membersLabel: 'اعضا',
      inviteShort: 'دعوت دوستان',
      settingsLabel: 'تنظیمات',
      fullscreenLabel: 'تمام‌صفحه',
    },
    chat: {
      title: 'گفت‌وگوی زنده سالن',
      disabledBanner: 'چت سالن توسط میزبان غیرفعال شده است.',
      mutedBanner: 'ارسال پیام برای شما توسط میزبان محدود شده است.',
      inputPlaceholder: 'پیام خود را برای حاضرین بنویسید…',
      send: 'ارسال',
      spoilerToggle: 'اسپویلر',
      spoilerWarning: 'پیام دارای اسپویلر',
      revealSpoiler: 'نمایش متن',
      hideSpoiler: 'مخفی کردن',
      replyingTo: 'پاسخ به',
      cancelReply: 'لغو',
      reply: 'پاسخ',
      deleteMessage: 'حذف',
      deletedPlaceholder: 'این پیام توسط مدیریت حذف شد',
      reportMessage: 'گزارش',
      blockUser: 'مسدودسازی کاربر',
      blockedNotice: 'پیام‌های کاربران مسدودشده نمایش داده نمی‌شوند.',
      unblockAll: 'رفع مسدودیت',
      typingSuffix: 'در حال نوشتن…',
      jumpToLatest: 'پیام‌های جدید',
      emojiTitle: 'افزودن ایموجی',
      emptyState: 'پیش از شروع فیلم به دوستانتان سلام کنید.',
    },
    reactions: {
      rateLimited: 'لطفاً چند لحظه صبر کنید تا واکنش بعدی ثبت شود.',
      items: {
        love: 'عاشقانه',
        funny: 'خنده‌دار',
        surprised: 'شگفت‌زده',
        sad: 'غم‌انگیز',
        amazing: 'فوق‌العاده',
        applause: 'تشویق',
      },
    },
    participants: {
      title: 'مدیریت تماشاگران',
      onlineCount: 'آنلاین',
      muteChat: 'بی‌صدا در چت',
      unmuteChat: 'رفع محدودیت چت',
      transferHost: 'انتقال میزبانی',
      removeUser: 'حذف از سالن',
      endRoom: 'پایان سالن برای همه',
      restrictAccessOn: 'قفل کردن ورود جدید',
      restrictAccessOff: 'باز کردن ورود به سالن',
      connectionLabels: {
        excellent: 'عالی',
        good: 'پایدار',
        fair: 'متوسط',
        reconnecting: 'اتصال مجدد',
      },
      mutedLabel: 'چت بسته',
    },
    invite: {
      title: 'دعوت دوستان به این اکران',
      roomCodeLabel: 'کد سالن',
      inviteLinkLabel: 'لینک مستقیم دعوت',
      copyCode: 'کپی کد',
      copyLink: 'کپی لینک',
      copiedFeedback: 'کپی شد',
      quickInviteTitle: 'ارسال اعلان برای دوستان در FENZO',
      sendInvite: 'ارسال دعوت',
      inviteSent: 'ارسال شد',
      disabledNotice: 'ارسال دعوت‌نامه جدید تنها توسط میزبان مجاز است.',
      byIdTitle: 'دعوت با آیدی دوست',
      byIdPlaceholder: 'آیدی دوستت رو بنویس (مثلاً @ali_99)',
      sendInviteBtn: 'ارسال دعوت‌نامه',
      sentInvitesTitle: 'دعوت‌نامه‌های ارسالی',
      simulateFriendAccept: 'قبول دعوت (تست)',
      changeTitleCta: 'تغییر فیلم یا سریال',
    },
    settings: {
      title: 'تنظیمات سالن و همگام‌سازی',
      subtitle: 'مدیریت سطح دسترسی پخش، قوانین چت و تنظیمات شبیه‌سازی پیش‌نمایش.',
      privacySection: 'حریم خصوصی و ظرفیت',
      controlsSection: 'دسترسی پخش و گفت‌وگو',
      experienceSection: 'تنظیمات نمایش سینما',
      simulationSection: 'شبیه‌سازی فرانت‌اند (فاز ۱)',
      simulationToggleLabel: 'فعال‌سازی فعالیت شبیه‌سازی‌شده مهمانان',
      simulationToggleDesc:
        'پاسخ‌های نمونه در چت و واکنش‌های زنده را به‌صورت محلی برای تست تک‌کاربره شبیه‌سازی می‌کند.',
      countdownSoundLabel: 'صدای شمارش معکوس ۳-۲-۱',
      restrictJoinLabel: 'مسدود کردن ورود افراد جدید',
      transferOnLeaveLabel: 'انتقال خودکار میزبانی هنگام خروج دائمی',
      architectureNoteTitle: 'آماده اتصال به بک‌اند NestJS و Socket.IO',
      architectureNoteBody:
        'سرویس‌ها با قراردادهای استاندارد برای هماهنگی لحظه‌ای از طریق Socket.IO، ذخیره دائمی PostgreSQL و حضور کاربران در Redis طراحی شده‌اند و هر کاربر استریم مجاز خود را دریافت می‌کند.',
      endRoomDanger: 'بستن کامل سالن',
    },
  },
  ar: {
    common: {
      brandTag: 'مشاهدة جماعية FENZO',
      watchTogether: 'شاهدوا معاً',
      watchTogetherSubtitle: 'صالة سينما خاصة متزامنة مع دردشة مباشرة وتفاعلات',
      createRoom: 'إنشاء غرفة',
      joinRoom: 'انضمام لغرفة',
      close: 'إغلاق',
      back: 'رجوع',
      cancel: 'إلغاء',
      save: 'حفظ التغييرات',
      hostBadge: 'المضيف',
      youBadge: 'أنت',
      online: 'متصل',
      offline: 'غير متصل',
      reconnecting: 'إعادة الاتصال',
      ready: 'جاهز',
      notReady: 'يستعد',
      seatsAvailable: 'مقاعد متاحة',
      participantsLabel: 'المشاهدون',
      demoNoticeBadge: 'المرحلة ١ · محاكاة وتزامن محلي',
      demoNoticeDetail:
        'يعمل تزامن التشغيل والدردشة محلياً عبر المتصفح و BroadcastChannel مع جاهزية كاملة للربط مع NestJS و Socket.IO.',
    },
    hub: {
      heroEyebrow: 'تجربة FENZO السينمائية الجماعية',
      heroTitle: 'شاهدوا معاً. عيشوا كل مشهد في لحظته.',
      heroHeadlineLine1: 'شاهدوا معاً.',
      heroHeadlineLine2: 'عيشوا كل مشهد في لحظته.',
      heroSubtitle:
        'أنشئ صالة عرض خاصة لأي عمل على FENZO، ادعُ أصدقاءك برمز موثق، واستمتعوا بتشغيل متزامن ودردشة فورية.',
      heroCreateCta: 'إنشاء غرفة مشاهدة',
      heroExploreSessionsCta: 'استعراض الجلسات السابقة',
      heroSyncBadge: 'تزامن سينمائي مباشر',
      heroLivePreviewCaption: 'صالة عرض خاصة · مشاهدة متزامنة مع الأصدقاء',
      activeSessionBanner: 'جلستك النشطة الآن',
      returnToRoom: 'العودة إلى صالة العرض',
      invitationsTitle: 'الدعوات والجلسات السابقة',
      invitationsEmpty: 'لا توجد دعوات حالياً. أدخل رمز غرفة أو أنشئ عرضاً خاصاً بك.',
      recentRoomsTitle: 'تمت مشاهدتها مؤخراً',
      recentRoomsEmpty: 'ستظهر الغرف التي أنشأتها أو انضممت إليها هنا.',
      featuredTitlesTitle: 'ابدأ غرفة عرض فوراً',
      featuredTitlesSubtitle: 'اختر أي فيلم أو مسلسل متاح لإنشاء غرفة مشاهدة خاصة.',
      acceptInvite: 'معاينة وانضمام',
      previewRoom: 'معاينة الغرفة',
      rejoinRoom: 'إعادة الانضمام',
      startWithMovie: 'استضافة عرض',
      expiredBadge: 'منتهية',
      fullBadge: 'مكتملة',
      yourIdLabel: 'معرّفك',
      idCopied: 'تم نسخ المعرّف',
      quickSetupTitle: 'إعداد صالة العرض الخاصة بك',
      step1Title: '١. اكتشف واختر العمل',
      step2Title: '٢. دعوة الأصدقاء',
      step3Title: '٣. إعدادات الغرفة',
      searchMediaPlaceholder: 'ابحث عن أي فيلم أو مسلسل...',
      allMedia: 'الكل',
      moviesOnly: 'أفلام',
      seriesOnly: 'مسلسلات',
      movieBadge: 'فيلم',
      seriesBadge: 'مسلسل',
      selectedPreviewBadge: 'العمل المختار للعرض',
      clearSelectionCta: 'إلغاء الاختيار',
      noSelectedMovieTitle: 'لم يتم اختيار أي عمل بعد',
      noSelectedMovieBody: 'اختر فيلماً أو مسلسلاً من القائمة أعلاه لتجهيز غرفة العرض الخاصة بك.',
      inviteIdPlaceholder: 'أدخل معرّف الصديق (مثال: @sara.cinema)',
      addIdCta: 'إضافة',
      quickFriendsHint: 'اقتراحات سريعة:',
      invitedFriendsEmptyTitle: 'لم تتم دعوة أصدقاء بعد',
      invitedFriendsEmptyBody: 'أدخل معرّف صديق أعلاه أو اختر من الاقتراحات السريعة لإرسال الدعوة.',
      launchWithInvitesCta: 'إنشاء الغرفة وبدء المشاهدة',
      launchSoloCta: 'إنشاء الغرفة وبدء المشاهدة',
      acceptAndWatch: 'قبول ومشاهدة',
      declineInvite: 'رفض',
      invitedToLabel: 'إلى:',
      pendingStatus: 'بانتظار القبول',
      acceptedStatus: 'تم القبول',
      noMediaMatches: 'لم يتم العثور على أعمال مطابقة',
      noMediaMatchesHint: 'جرّب كلمة بحث مختلفة أو أعد ضبط الفلتر.',
      resetSearchCta: 'عرض الكل',
      sessionsSectionTitle: 'نشاط المشاهدة الجماعية',
      sessionsSectionSubtitle: 'الدعوات الواردة وسجل الجلسات الحديثة',
    },
    create: {
      title: 'إنشاء غرفة مشاهدة جماعية',
      subtitle: 'اضبط اسم الغرفة، الخصوصية، السعة، وصلاحيات التحكم في التشغيل.',
      roomNameLabel: 'اسم الغرفة',
      roomNamePlaceholder: 'مثال: سهرة عرض Dune',
      selectedTitleLabel: 'العمل المختار',
      episodeLabel: 'اختر الحلقة',
      privacyLabel: 'خصوصية الغرفة',
      privacyPrivate: 'غرفة خاصة',
      privacyPrivateDesc: 'متاحة عبر رمز الغرفة الموثق',
      privacyInviteOnly: 'بدعوة فقط',
      privacyInviteOnlyDesc: 'مقيدة بروابط الدعوة المشفرة فقط',
      capacityLabel: 'الحد الأقصى للمشاركين',
      capacityUnit: 'مقاعد',
      controlModeLabel: 'صلاحية التحكم',
      hostOnlyLabel: 'المضيف فقط',
      hostOnlyDesc: 'المضيف وحده يتحكم في التشغيل والإيقاف وتغيير الحلقات',
      sharedControlsLabel: 'تحكم مشترك',
      sharedControlsDesc: 'يمكن للمشاهدين الموثقين التحكم في التشغيل المشترك',
      chatAvailabilityLabel: 'الدردشة المباشرة',
      invitePermissionsLabel: 'سماح الدعوة للمشاركين',
      enabled: 'مفعل',
      disabled: 'معطل',
      tokenPreviewLabel: 'معرّف الغرفة ورمز الدعوة',
      submitCta: 'إنشاء غرفة العرض',
      creatingCta: 'جارٍ تجهيز الصالة…',
      validationNameRequired: 'يرجى إدخال اسم للغرفة قبل المتابعة.',
      validationMovieUnavailable: 'هذا العمل غير متاح للمشاهدة الجماعية حالياً.',
    },
    join: {
      title: 'الانضمام إلى غرفة مشاهدة',
      subtitle: 'أدخل رمز الدعوة أو ألصق رابط FENZO للتحقق من توفر المقاعد.',
      inputLabel: 'رمز الدعوة أو الرابط',
      inputPlaceholder: 'FNZ-7421 أو رابط الدعوة',
      validateCta: 'تحقق من الغرفة',
      validatingCta: 'جارٍ التحقق…',
      joinNowCta: 'دخول الصالة',
      joiningCta: 'جارٍ المزامنة…',
      quickTestLabel: 'حالات اختبار تجريبية',
      previewTitle: 'تفاصيل الغرفة الموثقة',
      hostedBy: 'بإشراف',
      roomStatusLabel: 'الحالة',
      seatsLabel: 'المقاعد المتوفرة',
      participantsPreview: 'المتواجدون حالياً',
      statusLabels: {
        lobby: 'في صالة الانتظار',
        countdown: 'يبدأ قريباً',
        playing: 'قيد التشغيل',
        paused: 'متوقف مؤقتاً',
        ended: 'انتهى العرض',
      },
      errors: {
        invalid_input: 'يرجى إدخال رمز غرفة صحيح (مثل FNZ-7421) أو رابط دعوة صالح.',
        not_found: 'لم يتم العثور على غرفة تطابق هذا الرمز.',
        expired: 'انتهت صلاحية هذه الدعوة.',
        full: 'الغرفة وصلت إلى الحد الأقصى للمشاركين.',
        unavailable: 'هذا المحتوى غير متاح في باقتك أو منطقتك الحالية.',
        unauthorized: 'تم رفض الوصول: رمز الدعوة غير صالح أو الغرفة مقفلة.',
      },
    },
    lobby: {
      waitingRoomBadge: 'صالة انتظار العرض',
      hostedBy: 'المضيف',
      participantsHeading: 'المشاركون في الصالة',
      activityHeading: 'سجل النشاط',
      readyToggleReady: 'جاهز للمشاهدة',
      readyToggleMark: 'تحديد كجاهز',
      inviteFriends: 'دعوة أصدقاء',
      copyInviteLink: 'نسخ رابط الدعوة',
      copiedLink: 'تم نسخ الرابط',
      roomSettings: 'إعدادات الغرفة',
      leaveRoom: 'مغادرة الغرفة',
      startWatching: 'بدء المشاهدة الآن',
      waitingForHost: 'بانتظار بدء المضيف للتشغيل…',
      countdownSubtitle: 'مزامنة التشغيل السينمائي لجميع الحضور',
      countdownPlayWord: 'انطلاق',
      countdownSoundOn: 'صوت العد التنازلي مفعل',
      countdownSoundOff: 'صوت العد التنازلي مكتوم',
    },
    cinema: {
      liveSyncLabel: 'متزامن',
      syncingRateLabel: 'معايرة التزامن',
      reconnectingLabel: 'إعادة الاتصال…',
      driftLabel: 'الفارق',
      hostControlsNotice: 'تحكم المضيف فقط',
      sharedControlsNotice: 'تحكم مشترك',
      unauthorizedControlToast: 'وضع المضيف فقط مفعل — المضيف وحده يتحكم في التشغيل.',
      collapseChat: 'وضع السينما الكامل',
      expandChat: 'إظهار الدردشة',
      tabChat: 'الدردشة',
      tabParticipants: 'المشاركون',
      tabInfo: 'الغرفة',
      episodesButton: 'الحلقات',
      subtitlesLabel: 'الترجمة',
      audioLabel: 'الصوت',
      qualityLabel: 'الجودة',
      simulateDrop: 'اختبار الانقطاع',
      reconnectNow: 'مزامنة الآن',
      leaveRoom: 'مغادرة',
      syncPlaybackNow: 'ضبط الإطار',
      endedBanner: 'انتهى العرض. يمكن للمضيف إعادة التشغيل أو اختيار الحلقة التالية.',
      hostReconnectingNotice: 'انقطع اتصال المضيف مؤقتاً — تم حفظ الغرفة لحين عودته.',
      syncStates: {
        synced: 'متزامن',
        connecting: 'جارٍ الاتصال',
        reconnecting: 'إعادة الاتصال',
        outOfSync: 'خارج التزامن',
      },
      privacyLabels: {
        private: 'خاصة',
        'invite-only': 'خاصة',
        public: 'عامة',
      },
      requestControl: 'طلب التحكم',
      controlRequested: 'تم إرسال الطلب',
      grantControl: 'السماح بالتحكم للجميع',
      requestControlMessage: 'طلب التحكم في التشغيل',
      outOfSyncBanner: 'وقت التشغيل مختلف عن الغرفة.',
      backToSyncCta: 'مزامنة الآن',
      hostMenuLabel: 'إدارة المضيف',
      leaveConfirmTitle: 'مغادرة غرفة المشاهدة؟',
      leaveConfirmBody: 'ستخرج من صالة العرض ويمكنك العودة لاحقاً عبر رمز الدعوة.',
      endConfirmTitle: 'إنهاء الجلسة للجميع؟',
      endConfirmBody: 'سيتوقف التشغيل وتُغلق الغرفة لجميع الأعضاء.',
      confirmLeave: 'مغادرة',
      confirmEnd: 'إنهاء الجلسة',
      membersLabel: 'الأعضاء',
      inviteShort: 'دعوة أصدقاء',
      settingsLabel: 'الإعدادات',
      fullscreenLabel: 'ملء الشاشة',
    },
    chat: {
      title: 'الدردشة المباشرة',
      disabledBanner: 'أوقف المضيف الدردشة في هذه الغرفة.',
      mutedBanner: 'تم كتم مشاركتك في الدردشة من قبل المضيف.',
      inputPlaceholder: 'أرسل رسالة للمشاهدين…',
      send: 'إرسال',
      spoilerToggle: 'حرق أحداث',
      spoilerWarning: 'رسالة تحتوي على حرق أحداث',
      revealSpoiler: 'كشف المحتوى',
      hideSpoiler: 'إخفاء',
      replyingTo: 'رداً على',
      cancelReply: 'إلغاء',
      reply: 'رد',
      deleteMessage: 'حذف',
      deletedPlaceholder: 'تم حذف الرسالة',
      reportMessage: 'إبلاغ',
      blockUser: 'حظر المستخدم',
      blockedNotice: 'يتم إخفاء رسائل المستخدمين المحظورين.',
      unblockAll: 'إلغاء الحظر',
      typingSuffix: 'يكتب الآن…',
      jumpToLatest: 'أحدث الرسائل',
      emojiTitle: 'إدراج رمز',
      emptyState: 'رحب بأصدقائك قبل بدء العرض.',
    },
    reactions: {
      rateLimited: 'انتظر لحظة قبل إرسال تفاعل آخر.',
      items: {
        love: 'إعجاب',
        funny: 'مضحك',
        surprised: 'مدهش',
        sad: 'حزين',
        amazing: 'رائع',
        applause: 'تصفيق',
      },
    },
    participants: {
      title: 'إدارة المشاركين',
      onlineCount: 'متصل',
      muteChat: 'كتم في الدردشة',
      unmuteChat: 'إلغاء الكتم',
      transferHost: 'نقل الاستضافة',
      removeUser: 'إزالة',
      endRoom: 'إنهاء الغرفة للجميع',
      restrictAccessOn: 'قفل الانضمام',
      restrictAccessOff: 'فتح الانضمام',
      connectionLabels: {
        excellent: 'ممتاز',
        good: 'مستقر',
        fair: 'متوسط',
        reconnecting: 'إعادة الاتصال',
      },
      mutedLabel: 'مكتوم',
    },
    invite: {
      title: 'دعوة الأصدقاء للعرض',
      roomCodeLabel: 'رمز الغرفة',
      inviteLinkLabel: 'رابط الدعوة المباشر',
      copyCode: 'نسخ الرمز',
      copyLink: 'نسخ الرابط',
      copiedFeedback: 'تم النسخ',
      quickInviteTitle: 'إشعار الأصدقاء على FENZO',
      sendInvite: 'إرسال دعوة',
      inviteSent: 'تمت الدعوة',
      disabledNotice: 'المضيف فقط يمكنه إرسال دعوات جديدة.',
      byIdTitle: 'الدعوة عبر معرّف المستخدم',
      byIdPlaceholder: 'أدخل معرّف الصديق (مثال: @ali_99)',
      sendInviteBtn: 'إرسال الدعوة',
      sentInvitesTitle: 'الدعوات المرسلة',
      simulateFriendAccept: 'قبول (تجريبي)',
      changeTitleCta: 'تغيير الفيلم أو المسلسل',
    },
    settings: {
      title: 'إعدادات الغرفة والتزامن',
      subtitle: 'تحكم في الخصوصية، الصلاحيات، وخيارات المحاكاة التجريبية.',
      privacySection: 'الخصوصية والسعة',
      controlsSection: 'صلاحيات التشغيل والدردشة',
      experienceSection: 'تفضيلات الصالة',
      simulationSection: 'محاكاة الواجهة (المرحلة ١)',
      simulationToggleLabel: 'نشاط المشاهدين التجريبي',
      simulationToggleDesc: 'يعرض رسائل وتفاعلات تجريبية محلياً لتوضيح تجربة المشاهدة الجماعية.',
      countdownSoundLabel: 'تنبيه صوتي للعد التنازلي 3-2-1',
      restrictJoinLabel: 'منع انضمام أعضاء جدد',
      transferOnLeaveLabel: 'نقل الاستضافة تلقائياً عند المغادرة النهائية',
      architectureNoteTitle: 'جاهز للربط مع NestJS و Socket.IO',
      architectureNoteBody:
        'الخدمات معزولة بواجهات نظيفة للتكامل مع Socket.IO و PostgreSQL و Redis دون نقل ملفات الفيديو عبر السوكيت.',
      endRoomDanger: 'إنهاء الغرفة',
    },
  },
};
