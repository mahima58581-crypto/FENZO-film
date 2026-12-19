import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { CATALOG } from '../../../data/catalog';
import { GENRE_LABELS } from '../../../i18n/translations';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { useWatchParty } from '../hooks/useWatchParty';
import { HostControlMode, RoomPrivacy } from '../types/watchParty';
import { getDefaultRoomName } from '../utils/roomHelpers';
import { generateInviteToken, generateRoomCode } from '../utils/syncEngine';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';

interface CreateRoomModalProps {
  isOpen: boolean;
  media: MediaItem;
  language: Language;
  initialEpisodeId?: string;
  initialSeasonNumber?: number;
  onClose: () => void;
}

export const CreateRoomModal: React.FC<CreateRoomModalProps> = ({
  isOpen,
  media,
  language,
  initialEpisodeId,
  initialSeasonNumber,
  onClose,
}) => {
  const copy = WATCH_PARTY_COPY[language].create;
  const hubCopy = WATCH_PARTY_COPY[language].hub;
  const inviteCopy = WATCH_PARTY_COPY[language].invite;
  const commonCopy = WATCH_PARTY_COPY[language].common;
  const { createRoom } = useWatchParty();
  const prefersReduced = useReducedMotion();

  const [selectedMedia, setSelectedMedia] = useState<MediaItem>(media);
  const [roomName, setRoomName] = useState(() => getDefaultRoomName(media, language));
  const [selectedSeasonNum, setSelectedSeasonNum] = useState<number | undefined>(
    initialSeasonNumber ?? media.seasons?.[0]?.seasonNumber
  );
  const [selectedEpisodeId, setSelectedEpisodeId] = useState<string | undefined>(
    initialEpisodeId ?? media.seasons?.[0]?.episodes?.[0]?.id
  );
  const [privacy, setPrivacy] = useState<RoomPrivacy>('private');
  const [maxCapacity, setMaxCapacity] = useState<number>(8);
  const [controlMode, setControlMode] = useState<HostControlMode>('shared');
  const [chatEnabled, setChatEnabled] = useState<boolean>(true);
  const [allowParticipantInvites, setAllowParticipantInvites] = useState<boolean>(true);
  const [inviteIdInput, setInviteIdInput] = useState('');
  const [invitedIds, setInvitedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const previewIdentifiers = useMemo(
    () => ({ code: generateRoomCode(), token: generateInviteToken() }),
    [isOpen, selectedMedia.id]
  );

  useEffect(() => {
    if (!isOpen) return;
    setSelectedMedia(media);
    setRoomName(getDefaultRoomName(media, language));
    setSelectedSeasonNum(initialSeasonNumber ?? media.seasons?.[0]?.seasonNumber);
    setSelectedEpisodeId(initialEpisodeId ?? media.seasons?.[0]?.episodes?.[0]?.id);
    setInviteIdInput('');
    setInvitedIds([]);
    setErrorMsg(null);
  }, [isOpen, media, language, initialEpisodeId, initialSeasonNumber]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeSeason =
    selectedMedia.seasons?.find((s) => s.seasonNumber === selectedSeasonNum) ??
    selectedMedia.seasons?.[0];
  const localizedTitle = tText(selectedMedia.title, language);
  const genreLine = selectedMedia.genres
    .slice(0, 2)
    .map((g) => GENRE_LABELS[g]?.[language] ?? g)
    .join(' / ');

  const addInviteId = () => {
    const parts = inviteIdInput
      .split(/[,،\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setInvitedIds((prev) => Array.from(new Set([...prev, ...parts])));
    setInviteIdInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomName.trim()) {
      setErrorMsg(copy.validationNameRequired);
      return;
    }
    const pendingParts = inviteIdInput
      .split(/[,،\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const finalInviteIds = Array.from(new Set([...invitedIds, ...pendingParts]));
    setSubmitting(true);
    setErrorMsg(null);
    try {
      await createRoom({
        name: roomName,
        mediaId: selectedMedia.id,
        episodeId: selectedMedia.type === 'series' ? selectedEpisodeId : undefined,
        seasonNumber: selectedMedia.type === 'series' ? selectedSeasonNum : undefined,
        privacy,
        maxCapacity,
        controlMode,
        chatEnabled,
        allowParticipantInvites,
        invitedUserIds: finalInviteIds,
      });
    } catch {
      setErrorMsg(copy.validationMovieUnavailable);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-6 overflow-y-auto"
    >
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="fenzo-wp-panel-gold relative w-full max-w-2xl overflow-hidden my-auto"
      >
        <div aria-hidden="true" className="h-[2px] w-full fenzo-wp-metallic-line" />

        <div className="p-5 sm:p-7 max-h-[88vh] overflow-y-auto no-scrollbar">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#111412]/[0.08] dark:border-white/[0.08]">
            <div>
              <p className="text-[11px] font-bold tracking-[0.14em] text-[#2D6200] dark:text-[#70E000]">
                {commonCopy.brandTag}
              </p>
              <h2 className="mt-1 text-xl sm:text-2xl font-black text-[#141815] dark:text-[#F5F7F5]">
                {copy.title}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#555E58] dark:text-[#92999A]">{copy.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={commonCopy.close}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border border-[#111412]/12 dark:border-white/12 bg-[#F4F6F5] dark:bg-[#111416] text-[#555E58] dark:text-[#92999A] hover:border-[#70E000]/50 hover:text-[#141815] dark:hover:text-[#F5F7F5] transition-colors cursor-pointer"
            >
              <AppIcon name="ui.close" size="xs" />
            </button>
          </div>

          {/* Selected Movie Card + Quick Switcher */}
          <div className="mt-5 space-y-3">
            <div className="flex items-center gap-4 p-3.5 rounded-[14px] bg-[#F4F6F5]/95 dark:bg-[#111416]/95 border border-[#111412]/10 dark:border-white/10">
              <div className="h-24 w-16 sm:h-28 sm:w-20 shrink-0 overflow-hidden rounded-[9px] border border-[#70E000]/40 bg-[#F4F6F5] dark:bg-[#0B0D0E]">
                <MediaImage src={selectedMedia.poster} alt={localizedTitle} className="h-full w-full" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-[#2D6200] dark:text-[#70E000]">
                  {copy.selectedTitleLabel}
                </p>
                <h3 className="mt-0.5 text-base sm:text-lg font-extrabold text-[#141815] dark:text-[#F5F7F5] truncate">
                  {localizedTitle}
                </h3>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#555E58] dark:text-[#92999A]">
                  <span className="font-mono-tabular text-[#141815] dark:text-[#F5F7F5] font-semibold">
                    {selectedMedia.year}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{genreLine}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{selectedMedia.durationMinutes}m</span>
                </div>
                <div className="mt-2 flex items-center gap-2 text-[11px] text-[#555E58] dark:text-[#92999A] font-mono-tabular">
                  <AppIcon name="party.code" size={14} tone="active" />
                  <span className="text-[#141815] dark:text-[#F5F7F5] font-bold">{previewIdentifiers.code}</span>
                  <span aria-hidden="true">/</span>
                  <span className="truncate max-w-[160px]">{previewIdentifiers.token}</span>
                </div>
              </div>
            </div>

            <select
              aria-label={inviteCopy.changeTitleCta}
              value={selectedMedia.id}
              onChange={(e) => {
                const next = CATALOG.find((m) => m.id === e.target.value);
                if (!next) return;
                setSelectedMedia(next);
                setRoomName(getDefaultRoomName(next, language));
                setSelectedSeasonNum(next.seasons?.[0]?.seasonNumber);
                setSelectedEpisodeId(next.seasons?.[0]?.episodes?.[0]?.id);
              }}
              className="fenzo-wp-input px-3.5 py-2.5 text-xs font-semibold cursor-pointer"
            >
              {CATALOG.map((item) => (
                <option key={item.id} value={item.id} className="bg-[#F4F6F5] dark:bg-[#111416]">
                  {tText(item.title, language)} (
                  {item.type === 'series' ? hubCopy.seriesBadge : hubCopy.movieBadge})
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-5">
            {/* Room Name */}
            <div>
              <label
                htmlFor="wp-room-name"
                className="block text-xs font-bold text-[#141815] dark:text-[#F5F7F5] mb-1.5"
              >
                {copy.roomNameLabel}
              </label>
              <input
                id="wp-room-name"
                type="text"
                maxLength={70}
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder={copy.roomNamePlaceholder}
                className="fenzo-wp-input px-3.5 py-2.5 text-sm"
              />
            </div>

            {/* Invite Friend IDs */}
            <div className="space-y-2">
              <label
                htmlFor="wp-modal-invite-id"
                className="block text-xs font-bold text-[#141815] dark:text-[#F5F7F5]"
              >
                {hubCopy.step2Title}
              </label>
              <div className="flex gap-2">
                <input
                  id="wp-modal-invite-id"
                  type="text"
                  value={inviteIdInput}
                  onChange={(e) => setInviteIdInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addInviteId();
                    }
                  }}
                  placeholder={hubCopy.inviteIdPlaceholder}
                  className="fenzo-wp-input flex-1 px-3.5 py-2 text-xs sm:text-sm"
                />
                <button
                  type="button"
                  onClick={addInviteId}
                  className="inline-flex items-center gap-1.5 rounded-[11px] border border-[#111412]/15 dark:border-white/15 bg-[#ECEFED] dark:bg-[#202527] px-3.5 py-2 text-xs font-bold text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/50 cursor-pointer"
                >
                  <AppIcon name="ui.plus" size={14} tone="active" />
                  <span>{hubCopy.addIdCta}</span>
                </button>
              </div>
              {invitedIds.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {invitedIds.map((id) => (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1 rounded-[8px] bg-white dark:bg-[#181C1E] border border-[#70E000]/45 px-2.5 py-1 text-[11px] font-mono-tabular text-[#2D6200] dark:text-[#70E000]"
                    >
                      <span>{id}</span>
                      <button
                        type="button"
                        onClick={() => setInvitedIds((prev) => prev.filter((item) => item !== id))}
                        aria-label={commonCopy.close}
                        className="text-[#555E58] dark:text-[#92999A] hover:text-[#141815] dark:hover:text-[#F5F7F5] cursor-pointer"
                      >
                        <AppIcon name="ui.close" size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Series Episode Selector */}
            {selectedMedia.type === 'series' &&
              selectedMedia.seasons &&
              selectedMedia.seasons.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#141815] dark:text-[#F5F7F5] mb-1.5">
                      <AppIcon name="nav.movies" size={14} tone="active" className="inline me-1" />
                      {copy.episodeLabel}
                    </label>
                    <select
                      value={selectedSeasonNum}
                      onChange={(e) => {
                        const nextSNum = Number(e.target.value);
                        setSelectedSeasonNum(nextSNum);
                        const matched = selectedMedia.seasons?.find(
                          (s) => s.seasonNumber === nextSNum
                        );
                        if (matched?.episodes[0]) {
                          setSelectedEpisodeId(matched.episodes[0].id);
                        }
                      }}
                      className="fenzo-wp-input px-3 py-2.5 text-xs sm:text-sm cursor-pointer"
                    >
                      {selectedMedia.seasons.map((s) => (
                        <option key={s.seasonNumber} value={s.seasonNumber} className="bg-[#F4F6F5] dark:bg-[#111416]">
                          {tText(s.title, language)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {activeSeason && (
                    <div className="sm:pt-6">
                      <select
                        value={selectedEpisodeId}
                        onChange={(e) => setSelectedEpisodeId(e.target.value)}
                        className="fenzo-wp-input px-3 py-2.5 text-xs sm:text-sm cursor-pointer"
                      >
                        {activeSeason.episodes.map((ep) => (
                          <option key={ep.id} value={ep.id} className="bg-[#F4F6F5] dark:bg-[#111416]">
                            E{ep.number} · {tText(ep.title, language)}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

            {/* Privacy & Host Control Mode */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-bold text-[#141815] dark:text-[#F5F7F5] mb-2">{copy.privacyLabel}</p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'private', label: copy.privacyPrivate, icon: 'party.private' },
                      { id: 'invite-only', label: copy.privacyInviteOnly, icon: 'sub.shield' },
                    ] as const
                  ).map((opt) => {
                    const active = privacy === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPrivacy(opt.id)}
                        className={`flex flex-col items-start gap-1 rounded-[11px] p-2.5 border text-start transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#70E000]/10 border-[#70E000]/65 text-[#141815] dark:text-[#F5F7F5]'
                            : 'bg-[#F4F6F5] dark:bg-[#111416] border-[#111412]/10 dark:border-white/10 text-[#555E58] dark:text-[#92999A] hover:text-[#141815] dark:hover:text-[#F5F7F5]'
                        }`}
                      >
                        <AppIcon
                          name={opt.icon}
                          size={14}
                          className={active ? 'text-[#2D6200] dark:text-[#70E000]' : ''}
                        />
                        <span className="text-xs font-bold">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-[#141815] dark:text-[#F5F7F5] mb-2">{copy.controlModeLabel}</p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'host-only', label: copy.hostOnlyLabel, icon: 'party.host' },
                      { id: 'shared', label: copy.sharedControlsLabel, icon: 'party.participants' },
                    ] as const
                  ).map((opt) => {
                    const active = controlMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setControlMode(opt.id)}
                        className={`flex flex-col items-start gap-1 rounded-[11px] p-2.5 border text-start transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#70E000]/10 border-[#70E000]/65 text-[#141815] dark:text-[#F5F7F5]'
                            : 'bg-[#F4F6F5] dark:bg-[#111416] border-[#111412]/10 dark:border-white/10 text-[#555E58] dark:text-[#92999A] hover:text-[#141815] dark:hover:text-[#F5F7F5]'
                        }`}
                      >
                        <AppIcon
                          name={opt.icon}
                          size={14}
                          className={active ? 'text-[#2D6200] dark:text-[#70E000]' : ''}
                        />
                        <span className="text-xs font-bold">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Capacity Selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-[#141815] dark:text-[#F5F7F5]">{copy.capacityLabel}</span>
                <span className="text-xs font-mono-tabular font-bold text-[#2D6200] dark:text-[#70E000]">
                  {maxCapacity} {copy.capacityUnit}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {[2, 4, 6, 8, 12].map((cap) => (
                  <button
                    key={cap}
                    type="button"
                    onClick={() => setMaxCapacity(cap)}
                    className={`rounded-[10px] border min-h-[38px] text-xs font-mono-tabular font-bold transition-colors cursor-pointer ${
                      maxCapacity === cap
                        ? 'border-[#70E000]/65 bg-[#ECEFED] dark:bg-[#202527] text-[#2D6200] dark:text-[#70E000]'
                        : 'border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5] dark:bg-[#111416] text-[#555E58] dark:text-[#92999A] hover:text-[#141815] dark:hover:text-[#F5F7F5]'
                    }`}
                  >
                    {cap}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat & Invite Permissions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setChatEnabled((v) => !v)}
                aria-pressed={chatEnabled}
                className="flex items-center justify-between gap-3 rounded-[11px] px-3.5 py-2.5 border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5] dark:bg-[#111416] text-xs cursor-pointer hover:border-[#111412]/20 dark:hover:border-white/20"
              >
                <span className="flex items-center gap-2 font-semibold text-[#141815] dark:text-[#F5F7F5]">
                  <AppIcon
                    name="party.chat"
                    size="xs"
                    className={chatEnabled ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#555E58] dark:text-[#92999A]'}
                  />
                  <span>{copy.chatAvailabilityLabel}</span>
                </span>
                <span className={chatEnabled ? 'text-[#2D6200] dark:text-[#70E000] font-bold' : 'text-[#555E58] dark:text-[#92999A]'}>
                  {chatEnabled ? copy.enabled : copy.disabled}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setAllowParticipantInvites((v) => !v)}
                aria-pressed={allowParticipantInvites}
                className="flex items-center justify-between gap-3 rounded-[11px] px-3.5 py-2.5 border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5] dark:bg-[#111416] text-xs cursor-pointer hover:border-[#111412]/20 dark:hover:border-white/20"
              >
                <span className="flex items-center gap-2 font-semibold text-[#141815] dark:text-[#F5F7F5]">
                  <AppIcon
                    name="party.invite"
                    size="xs"
                    className={allowParticipantInvites ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#555E58] dark:text-[#92999A]'}
                  />
                  <span>{copy.invitePermissionsLabel}</span>
                </span>
                <span
                  className={
                    allowParticipantInvites ? 'text-[#2D6200] dark:text-[#70E000] font-bold' : 'text-[#555E58] dark:text-[#92999A]'
                  }
                >
                  {allowParticipantInvites ? copy.enabled : copy.disabled}
                </span>
              </button>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="rounded-[10px] bg-white dark:bg-[#181C1E] border border-[#70E000]/55 px-3.5 py-2.5 text-xs font-semibold text-[#2D6200] dark:text-[#70E000]"
              >
                {errorMsg}
              </p>
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-[#111412]/[0.08] dark:border-white/[0.08]">
              <button
                type="button"
                onClick={onClose}
                className="rounded-[11px] border border-[#111412]/14 dark:border-white/14 bg-white dark:bg-[#181C1E] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#141815] dark:text-[#F5F7F5] hover:border-[#111412]/30 dark:hover:border-white/30 cursor-pointer"
              >
                {commonCopy.cancel}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="fenzo-wp-launch-btn inline-flex items-center justify-center gap-2 rounded-[12px] px-6 py-2.5 text-xs sm:text-sm font-black cursor-pointer"
              >
                <span>{submitting ? copy.creatingCta : copy.submitCta}</span>
                <AppIcon name="ui.chevronRight" size="xs" className="rtl:rotate-180" />
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};
