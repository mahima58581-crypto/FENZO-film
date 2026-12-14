import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Check,
  ChevronRight,
  Clock,
  Copy,
  Crown,
  Film,
  LogOut,
  Play,
  Send,
  Settings,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CATALOG } from '../../../data/catalog';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { useWatchParty } from '../hooks/useWatchParty';
import { WatchPartyRoom } from '../types/watchParty';
import { formatRelativeTimestamp, playCountdownChime } from '../utils/roomHelpers';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';
import { InvitationPanel } from './InvitationPanel';
import { ParticipantAvatar } from './ParticipantAvatar';
import { RoomSettings } from './RoomSettings';

interface WatchPartyLobbyProps {
  room: WatchPartyRoom;
  media: MediaItem;
  language: Language;
}

export const WatchPartyLobby: React.FC<WatchPartyLobbyProps> = ({
  room,
  media,
  language,
}) => {
  const copy = WATCH_PARTY_COPY[language].lobby;
  const hubCopy = WATCH_PARTY_COPY[language].hub;
  const inviteCopy = WATCH_PARTY_COPY[language].invite;
  const commonCopy = WATCH_PARTY_COPY[language].common;
  const prefersReduced = useReducedMotion();

  const {
    viewer,
    roomInvitations,
    toggleReady,
    startScreeningCountdown,
    completeCountdownAndPlay,
    updateSettings,
    leaveActiveRoom,
    inviteFriend,
    acceptInvitation,
    changeRoomMedia,
    onShowToast,
  } = useWatchParty();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [inviteIdInput, setInviteIdInput] = useState('');
  const [sendingInvite, setSendingInvite] = useState(false);
  const [countdownStep, setCountdownStep] = useState<3 | 2 | 1 | 'play' | null>(null);

  const isHost = room.hostId === viewer.userId;
  const canControlMedia = isHost || room.settings.controlMode === 'shared';
  const canInviteFriends = isHost || room.settings.allowParticipantInvites;
  const currentParticipant = room.participants.find((p) => p.userId === viewer.userId);
  const isReady = currentParticipant?.isReady ?? false;
  const localizedTitle = tText(media.title, language);

  useEffect(() => {
    if (room.status !== 'countdown') {
      setCountdownStep(null);
      return;
    }

    const sequence: (3 | 2 | 1 | 'play')[] = [3, 2, 1, 'play'];
    let idx = 0;
    setCountdownStep(sequence[0]);
    if (room.settings.countdownSoundEnabled) {
      playCountdownChime(sequence[0]);
    }

    const interval = window.setInterval(() => {
      idx += 1;
      if (idx < sequence.length) {
        const nextVal = sequence[idx];
        setCountdownStep(nextVal);
        if (room.settings.countdownSoundEnabled) {
          playCountdownChime(nextVal);
        }
      } else {
        window.clearInterval(interval);
        if (isHost) {
          void completeCountdownAndPlay();
        }
      }
    }, 950);

    return () => window.clearInterval(interval);
  }, [room.status, room.settings.countdownSoundEnabled, isHost, completeCountdownAndPlay]);

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard?.writeText(room.inviteUrl);
      setCopiedLink(true);
      onShowToast?.(copy.copiedLink);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      onShowToast?.(room.inviteUrl);
    }
  };

  const handleSendQuickIdInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inviteIdInput.trim();
    if (!trimmed || !canInviteFriends || sendingInvite) return;
    setSendingInvite(true);
    try {
      await inviteFriend(trimmed);
      setInviteIdInput('');
      onShowToast?.(`${inviteCopy.inviteSent}: ${trimmed}`);
    } finally {
      setSendingInvite(false);
    }
  };

  const activeEpisode =
    media.type === 'series' && media.seasons
      ? media.seasons
          .flatMap((s) => s.episodes.map((ep) => ({ ep, seasonNumber: s.seasonNumber })))
          .find((pair) => pair.ep.id === (room.playback.episodeId ?? room.episodeId))
      : undefined;

  return (
    <section className="relative min-h-[82vh] overflow-hidden bg-[#101114] text-[#F5F5F7]">
      {/* Large Cinematic Artwork Backdrop */}
      <div className="absolute inset-0">
        <MediaImage
          src={media.backdrop}
          alt={localizedTitle}
          loading="eager"
          className="h-full w-full opacity-45 [&_img]:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#101114] via-[#191A1F]/85 to-[#101114]/70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#101114]/95 via-[#101114]/65 to-transparent rtl:bg-gradient-to-l"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
        {/* Top Lobby Utility Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[#9D9FA8]/20">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-[4px] bg-[#191A1F] border border-[#70E000]/55 px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#70E000]">
              {copy.waitingRoomBadge}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-[4px] bg-[#191A1F]/90 border border-[#9D9FA8]/30 px-2.5 py-1 text-[11px] text-[#9D9FA8]">
              {commonCopy.demoNoticeBadge}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                void updateSettings({
                  countdownSoundEnabled: !room.settings.countdownSoundEnabled,
                })
              }
              aria-label={
                room.settings.countdownSoundEnabled
                  ? copy.countdownSoundOn
                  : copy.countdownSoundOff
              }
              title={
                room.settings.countdownSoundEnabled
                  ? copy.countdownSoundOn
                  : copy.countdownSoundOff
              }
              className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-10 w-10"
            >
              {room.settings.countdownSoundEnabled ? (
                <Volume2 className="h-4 w-4 text-[#70E000]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#9D9FA8]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[40px] px-3.5 text-xs"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>{copy.roomSettings}</span>
            </button>

            <button
              type="button"
              onClick={() => void leaveActiveRoom()}
              className="fenzo-btn fenzo-btn-destructive min-h-[40px] px-3.5 text-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{copy.leaveRoom}</span>
            </button>
          </div>
        </div>

        {/* Main 2-Column Lobby Stage */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Screening Room Showcase */}
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 fenzo-wp-panel-gold p-5 sm:p-7 space-y-6"
          >
            <div className="flex flex-col sm:flex-row gap-5 items-start">
              <div className="w-28 sm:w-36 aspect-[2/3] shrink-0 overflow-hidden rounded-[6px] border border-[#70E000]/45 bg-[#101114] shadow-2xl">
                <MediaImage src={media.poster} alt={localizedTitle} className="h-full w-full" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-xs text-[#C4C8D0] font-mono-tabular">
                  <span>{room.code}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#F5F5F7]">
                    {room.participants.length}/{room.settings.maxCapacity} {commonCopy.participantsLabel}
                  </span>
                </div>
                <h1 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-[#F5F5F7] leading-tight">
                  {room.name}
                </h1>
                <p className="mt-1 text-sm sm:text-base font-bold text-[#70E000]">
                  {localizedTitle}
                  {activeEpisode && (
                    <span className="text-[#9D9FA8] font-semibold">
                      {' '}
                      · S{activeEpisode.seasonNumber} E{activeEpisode.ep.number} —{' '}
                      {tText(activeEpisode.ep.title, language)}
                    </span>
                  )}
                </p>

                <div className="mt-4 flex items-center gap-2.5 text-xs text-[#9D9FA8]">
                  <ParticipantAvatar
                    name={room.hostName}
                    avatarUrl={room.hostAvatar}
                    isHost
                    size="sm"
                  />
                  <span>
                    {copy.hostedBy}: <strong className="text-[#F5F5F7]">{room.hostName}</strong>
                  </span>
                </div>

                {/* Quick Movie/Series Switcher inside Lobby */}
                {canControlMedia && (
                  <div className="mt-4 rounded-[5px] bg-[#101114]/85 border border-[#9D9FA8]/28 p-3 space-y-2">
                    <label
                      htmlFor="wp-lobby-media-select"
                      className="flex items-center gap-1.5 text-[11px] font-bold text-[#9D9FA8]"
                    >
                      <Film className="h-3.5 w-3.5 text-[#C4C8D0]" aria-hidden="true" />
                      <span>{inviteCopy.changeTitleCta}</span>
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <select
                        id="wp-lobby-media-select"
                        value={media.id}
                        onChange={(e) => {
                          const next = CATALOG.find((m) => m.id === e.target.value);
                          if (!next) return;
                          const firstSeason = next.seasons?.[0];
                          const firstEp = firstSeason?.episodes?.[0];
                          void changeRoomMedia(
                            next.id,
                            next.type === 'series' ? firstEp?.id : undefined,
                            next.type === 'series' ? firstSeason?.seasonNumber : undefined
                          );
                        }}
                        className="flex-1 rounded-[5px] bg-[#191A1F] border border-[#9D9FA8]/35 px-3 py-2 text-xs font-semibold text-[#F5F5F7] focus:outline-none focus:border-[#70E000]"
                      >
                        {CATALOG.map((item) => (
                          <option key={item.id} value={item.id}>
                            {tText(item.title, language)} (
                            {item.type === 'series' ? hubCopy.seriesBadge : hubCopy.movieBadge})
                          </option>
                        ))}
                      </select>

                      {media.type === 'series' && media.seasons && media.seasons.length > 0 && (
                        <select
                          aria-label={WATCH_PARTY_COPY[language].create.episodeLabel}
                          value={activeEpisode?.ep.id ?? media.seasons[0]?.episodes[0]?.id ?? ''}
                          onChange={(e) => {
                            const epId = e.target.value;
                            const foundSeason = media.seasons?.find((s) =>
                              s.episodes.some((ep) => ep.id === epId)
                            );
                            void changeRoomMedia(
                              media.id,
                              epId,
                              foundSeason?.seasonNumber ?? media.seasons?.[0]?.seasonNumber
                            );
                          }}
                          className="sm:w-52 rounded-[5px] bg-[#191A1F] border border-[#9D9FA8]/35 px-3 py-2 text-xs text-[#F5F5F7] focus:outline-none focus:border-[#70E000]"
                        >
                          {media.seasons.flatMap((s) =>
                            s.episodes.map((ep) => (
                              <option key={ep.id} value={ep.id}>
                                S{s.seasonNumber} E{ep.number} · {tText(ep.title, language)}
                              </option>
                            ))
                          )}
                        </select>
                      )}
                    </div>
                  </div>
                )}

                {/* Invite & Copy Actions */}
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setInviteOpen(true)}
                    className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[42px] px-4 text-xs"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>{copy.inviteFriends}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopyInvite()}
                    className="fenzo-btn fenzo-btn-outline fenzo-btn-on-dark min-h-[42px] px-4 text-xs"
                  >
                    {copiedLink ? (
                      <Check className="h-3.5 w-3.5 text-[#70E000]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedLink ? copy.copiedLink : copy.copyInviteLink}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Host Start Action OR Guest Waiting Bar */}
            <div className="pt-5 border-t border-[#9D9FA8]/22 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => void toggleReady(!isReady)}
                aria-pressed={isReady}
                className={`fenzo-btn min-h-[44px] px-4 text-xs sm:text-sm ${
                  isReady
                    ? 'fenzo-btn-secondary fenzo-btn-on-dark !border-[#70E000]/65'
                    : 'fenzo-btn-outline fenzo-btn-on-dark'
                }`}
              >
                <Check className={`h-4 w-4 ${isReady ? 'text-[#70E000]' : 'text-[#9D9FA8]'}`} />
                <span>{isReady ? copy.readyToggleReady : copy.readyToggleMark}</span>
              </button>

              {isHost ? (
                <button
                  type="button"
                  disabled={room.status === 'countdown'}
                  onClick={() => void startScreeningCountdown()}
                  className="fenzo-btn fenzo-btn-primary min-h-[50px] px-6 py-2.5 text-sm sm:text-base rounded-[14px]"
                >
                  <Play className="h-4 w-4 fill-current shrink-0" aria-hidden="true" />
                  <span>{copy.startWatching}</span>
                  <ChevronRight className="fenzo-btn-arrow h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </button>
              ) : (
                <div className="flex items-center gap-2.5 rounded-[5px] bg-[#101114]/90 border border-[#9D9FA8]/35 px-4 py-3 text-xs sm:text-sm font-semibold text-[#F5F5F7]">
                  <span className="h-2 w-2 rounded-[2px] bg-[#70E000]" aria-hidden="true" />
                  <span>{copy.waitingForHost}</span>
                </div>
              )}
            </div>
          </motion.div>

          {/* Right: Direct ID Invite, Sent Invites, Participants & Live Activity Feed */}
          <div className="lg:col-span-5 space-y-5">
            {/* Inline Direct Invite by ID + Live Acceptance Status */}
            <div className="fenzo-wp-panel p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#9D9FA8]/20">
                <div className="flex items-center gap-2">
                  <UserPlus className="h-4 w-4 text-[#70E000]" />
                  <h2 className="text-sm font-extrabold text-[#F5F5F7]">{inviteCopy.byIdTitle}</h2>
                </div>
                {roomInvitations.length > 0 && (
                  <span className="font-mono-tabular text-[11px] font-bold text-[#70E000]">
                    {roomInvitations.length}
                  </span>
                )}
              </div>

              {canInviteFriends ? (
                <form onSubmit={(e) => void handleSendQuickIdInvite(e)} className="flex gap-2">
                  <input
                    type="text"
                    value={inviteIdInput}
                    onChange={(e) => setInviteIdInput(e.target.value)}
                    placeholder={inviteCopy.byIdPlaceholder}
                    className="flex-1 rounded-[5px] bg-[#101114] border border-[#9D9FA8]/35 px-3 py-2 text-xs text-[#F5F5F7] placeholder-[#9D9FA8]/70 focus:outline-none focus:border-[#70E000]"
                  />
                  <button
                    type="submit"
                    disabled={!inviteIdInput.trim() || sendingInvite}
                    className="fenzo-btn fenzo-btn-primary min-h-[38px] px-3.5 text-xs shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{inviteCopy.sendInviteBtn}</span>
                  </button>
                </form>
              ) : (
                <p className="text-xs text-[#9D9FA8]">{inviteCopy.disabledNotice}</p>
              )}

              {roomInvitations.length > 0 && (
                <div className="space-y-2 pt-1">
                  <p className="text-[11px] font-bold text-[#9D9FA8]">
                    {inviteCopy.sentInvitesTitle}
                  </p>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto no-scrollbar">
                    {roomInvitations.map((inv) => {
                      const isAccepted = inv.inviteStatus === 'accepted';
                      return (
                        <div
                          key={inv.id}
                          className="flex items-center justify-between gap-2 rounded-[5px] bg-[#101114]/90 border border-[#9D9FA8]/25 px-3 py-2 text-xs"
                        >
                          <div className="min-w-0 flex items-center gap-2">
                            <span className="font-mono-tabular font-bold text-[#F5F5F7] truncate">
                              {inv.recipientId ?? inv.hostName}
                            </span>
                            <span
                              className={`rounded-[4px] px-1.5 py-0.5 text-[10px] font-bold border ${
                                isAccepted
                                  ? 'bg-[#191A1F] border-[#70E000]/60 text-[#70E000]'
                                  : 'bg-[#191A1F] border-[#9D9FA8]/50 text-[#9D9FA8]'
                              }`}
                            >
                              {isAccepted ? hubCopy.acceptedStatus : hubCopy.pendingStatus}
                            </span>
                          </div>
                          {!isAccepted && (
                            <button
                              type="button"
                              onClick={() => void acceptInvitation(inv.id, true)}
                              className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[30px] px-2.5 py-1 text-[11px] shrink-0"
                            >
                              {inviteCopy.simulateFriendAccept}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Participants Card */}
            <div className="fenzo-wp-panel p-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#9D9FA8]/20">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#C4C8D0]" />
                  <h2 className="text-sm font-extrabold text-[#F5F5F7]">
                    {copy.participantsHeading}
                  </h2>
                </div>
                <span className="font-mono-tabular text-xs font-bold text-[#70E000]">
                  {room.participants.length}/{room.settings.maxCapacity}
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {room.participants.map((p, idx) => (
                  <motion.div
                    key={p.id}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.2 }}
                    className="flex items-center justify-between gap-3 rounded-[5px] bg-[#101114]/85 border border-[#9D9FA8]/22 px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ParticipantAvatar
                        name={p.name}
                        avatarUrl={p.avatarUrl}
                        isHost={p.role === 'host'}
                        isOnline={p.isOnline}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs sm:text-sm font-bold text-[#F5F5F7] truncate">
                            {p.name}
                          </span>
                          {p.userId === viewer.userId && (
                            <span className="text-[10px] font-bold text-[#C4C8D0]">
                              ({commonCopy.youBadge})
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#9D9FA8] flex items-center gap-1.5">
                          {p.role === 'host' && (
                            <span className="inline-flex items-center gap-1 text-[#70E000] font-semibold">
                              <Crown className="h-3 w-3" />
                              {commonCopy.hostBadge}
                            </span>
                          )}
                          {p.role === 'host' && <span aria-hidden="true">·</span>}
                          <span className={p.isOnline ? 'text-[#70E000]' : 'text-[#9D9FA8]'}>
                            {p.isOnline ? commonCopy.online : commonCopy.offline}
                          </span>
                        </p>
                      </div>
                    </div>

                    <span
                      className={`rounded-[4px] px-2 py-1 text-[10px] font-bold border ${
                        p.isReady
                          ? 'bg-[#191A1F] border-[#9D9FA8]/60 text-[#F5F5F7]'
                          : 'bg-[#191A1F] border-[#70E000]/40 text-[#70E000]'
                      }`}
                    >
                      {p.isReady ? commonCopy.ready : commonCopy.notReady}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Activity Feed */}
            <div className="fenzo-wp-panel p-5">
              <div className="flex items-center gap-2 pb-3 border-b border-[#9D9FA8]/20">
                <Clock className="h-4 w-4 text-[#70E000]" />
                <h2 className="text-sm font-extrabold text-[#F5F5F7]">{copy.activityHeading}</h2>
              </div>
              <div className="mt-3 space-y-2.5 max-h-56 overflow-y-auto no-scrollbar">
                {room.activityFeed.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-start justify-between gap-3 text-xs rounded-[4px] bg-[#101114]/70 px-3 py-2 border border-[#9D9FA8]/16"
                  >
                    <p className="text-[#F5F5F7]/90">
                      <strong className="text-[#70E000]">{act.actorName}</strong>{' '}
                      <span className="text-[#9D9FA8]">· {tText(act.message, language)}</span>
                    </p>
                    <span className="text-[10px] font-mono-tabular text-[#9D9FA8] shrink-0">
                      {formatRelativeTimestamp(act.timestamp, language)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cinematic 3 -> 2 -> 1 -> PLAY Countdown Overlay */}
      <AnimatePresence>
        {countdownStep !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#101114]/94 backdrop-blur-2xl select-none"
          >
            <div className="relative flex items-center justify-center h-44 w-44 sm:h-52 sm:w-52">
              <div
                aria-hidden="true"
                className="fenzo-wp-orbital-ring absolute inset-0 rounded-[7px] border border-[#70E000]/70 shadow-[0_0_40px_rgba(112,224,0,0.3)]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-3 rounded-[5px] border border-[#9D9FA8]/65 bg-[#191A1F]/95"
              />
              <div
                key={String(countdownStep)}
                className="fenzo-wp-countdown-digit relative z-10 text-center"
              >
                <span
                  className={`font-extrabold tracking-tight ${
                    countdownStep === 'play'
                      ? 'text-3xl sm:text-4xl text-[#C4C8D0]'
                      : 'text-6xl sm:text-7xl font-mono-tabular text-[#70E000]'
                  }`}
                >
                  {countdownStep === 'play' ? copy.countdownPlayWord : countdownStep}
                </span>
              </div>
            </div>
            <p className="mt-6 text-xs sm:text-sm font-semibold tracking-wide text-[#F5F5F7]">
              {copy.countdownSubtitle}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <InvitationPanel
        isOpen={inviteOpen}
        room={room}
        language={language}
        onClose={() => setInviteOpen(false)}
      />

      <RoomSettings
        isOpen={settingsOpen}
        room={room}
        language={language}
        onClose={() => setSettingsOpen(false)}
      />
    </section>
  );
};
