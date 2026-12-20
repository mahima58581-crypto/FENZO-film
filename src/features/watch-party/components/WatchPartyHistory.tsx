import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { FenzoHexagonLoader } from '../../../components/loading';
import { CATALOG } from '../../../data/catalog';
import { Language, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { WatchPartyHistoryEntry, WatchPartyInvitation } from '../types/watchParty';
import { formatRelativeTimestamp } from '../utils/roomHelpers';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';

interface WatchPartyHistoryProps {
  language: Language;
  invitations: WatchPartyInvitation[];
  history: WatchPartyHistoryEntry[];
  onAcceptInvite?: (invitation: WatchPartyInvitation) => Promise<void> | void;
  onDeclineInvite?: (invitationId: string) => Promise<void> | void;
  onPreviewInvite: (codeOrLink: string) => void;
  onRejoinRoom: (code: string) => void;
  compact?: boolean;
}

export const WatchPartyHistory: React.FC<WatchPartyHistoryProps> = ({
  language,
  invitations,
  history,
  onAcceptInvite,
  onDeclineInvite,
  onPreviewInvite,
  onRejoinRoom,
  compact = false,
}) => {
  const copy = WATCH_PARTY_COPY[language].hub;
  const joinCopy = WATCH_PARTY_COPY[language].join;
  const prefersReduced = useReducedMotion();
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  const handleAcceptClick = async (inv: WatchPartyInvitation) => {
    if (!onAcceptInvite) {
      onPreviewInvite(inv.code);
      return;
    }
    setAcceptingId(inv.id);
    try {
      await onAcceptInvite(inv);
    } finally {
      setAcceptingId(null);
    }
  };

  return (
    <div className={`grid grid-cols-1 ${compact ? 'gap-6' : 'lg:grid-cols-2 gap-6'}`}>
      {/* Invitations & Active Private Screenings */}
      <div className="fenzo-wp-panel overflow-hidden">
        <div aria-hidden="true" className="h-px w-full fenzo-wp-metallic-line opacity-75" />
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#111412]/[0.08] dark:border-white/[0.08]">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#70E000]/30 bg-[#70E000]/10 text-[#2D6200] dark:text-[#70E000]">
                <AppIcon name="profile.email" size="xs" />
              </span>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-[#141815] dark:text-[#F5F7F5]">
                  {copy.invitationsTitle}
                </h3>
                <p className="text-[11px] text-[#555E58] dark:text-[#92999A]">{copy.sessionsSectionSubtitle}</p>
              </div>
            </div>

            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-[8px] border border-[#70E000]/35 bg-[#70E000]/12 px-2 font-mono-tabular text-xs font-extrabold text-[#2D6200] dark:text-[#70E000]">
              {invitations.length}
            </span>
          </div>

          {invitations.length === 0 ? (
            <div className="fenzo-wp-well mt-4 flex flex-col items-center justify-center gap-2.5 px-4 py-8 text-center">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[11px] border border-[#111412]/10 dark:border-white/10 bg-white dark:bg-[#181C1E] text-[#555E58] dark:text-[#92999A]">
                <AppIcon name="profile.email" size="xs" />
              </span>
              <p className="max-w-xs text-xs text-[#555E58] dark:text-[#92999A] leading-relaxed">
                {copy.invitationsEmpty}
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3.5">
              {invitations.map((inv, idx) => {
                const media = CATALOG.find((m) => m.id === inv.mediaId) ?? CATALOG[0];
                const isFull = inv.participantCount >= inv.maxCapacity;
                const isExpired = inv.expiresAt < Date.now() || inv.status === 'ended';
                const isAccepted = inv.inviteStatus === 'accepted';
                const isBusy = acceptingId === inv.id;
                const isLive = !isExpired && (inv.status === 'playing' || inv.status === 'lobby');

                return (
                  <motion.div
                    key={inv.id}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, delay: idx * 0.04 }}
                    className="fenzo-wp-card group relative overflow-hidden p-4"
                  >
                    {/* Subtle poster/backdrop cinema wash */}
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                      <MediaImage
                        src={media.backdrop}
                        alt=""
                        className="h-full w-full object-cover opacity-[0.13] transition-opacity duration-300 group-hover:opacity-[0.2]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D0E]/95 via-[#111416]/90 to-[#181C1E]/80" />
                    </div>

                    <div className="relative space-y-3.5">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="h-20 w-14 shrink-0 overflow-hidden rounded-[9px] border border-[#70E000]/35 bg-[#F4F6F5] dark:bg-[#0B0D0E] shadow-[0_8px_20px_-8px_rgba(0,0,0,0.9)]">
                          <MediaImage
                            src={media.poster}
                            alt={tText(media.title, language)}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-[7px] border px-2 py-0.5 text-[10px] font-bold ${
                                isExpired || isFull
                                  ? 'border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5]/85 dark:bg-[#0B0D0E]/85 text-[#555E58] dark:text-[#92999A]'
                                  : isLive
                                  ? 'border-[#70E000]/35 bg-[#70E000]/12 text-[#2D6200] dark:text-[#70E000]'
                                  : 'border-[#111412]/15 dark:border-white/15 bg-[#F4F6F5]/85 dark:bg-[#0B0D0E]/85 text-[#141815] dark:text-[#F5F7F5]'
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className={`h-1.5 w-1.5 rounded-full ${
                                  isExpired || isFull ? 'bg-[#92999A]' : 'bg-[#70E000]'
                                }`}
                              />
                              <span>
                                {isExpired
                                  ? copy.expiredBadge
                                  : isFull
                                  ? copy.fullBadge
                                  : joinCopy.statusLabels[inv.status]}
                              </span>
                            </span>

                            {inv.recipientId && (
                              <span className="rounded-[7px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5]/80 dark:bg-[#0B0D0E]/80 px-2 py-0.5 font-mono-tabular text-[10px] font-semibold text-[#141815] dark:text-[#F5F7F5]">
                                {copy.invitedToLabel} {inv.recipientId}
                              </span>
                            )}
                          </div>

                          <h4 className="mt-1.5 text-sm font-extrabold text-[#141815] dark:text-[#F5F7F5] truncate">
                            {tText(media.title, language)}
                          </h4>

                          <p className="mt-0.5 text-xs text-[#555E58] dark:text-[#92999A] truncate">
                            {inv.roomName}
                            {inv.seasonNumber !== undefined && (
                              <span className="text-[#2D6200] dark:text-[#70E000] font-mono-tabular">
                                {' '}
                                · S{inv.seasonNumber}
                              </span>
                            )}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#555E58] dark:text-[#92999A]">
                            <span className="inline-flex items-center gap-1 font-semibold text-[#141815] dark:text-[#F5F7F5]">
                              <AppIcon name="party.host" size={12} tone="active" />
                              {inv.hostName}
                            </span>

                            <span className="inline-flex items-center gap-1 font-mono-tabular">
                              <AppIcon name="party.participants" size={12} className="text-[#555E58] dark:text-[#92999A]" />
                              {inv.participantCount}/{inv.maxCapacity}
                            </span>

                            {isAccepted && (
                              <span className="inline-flex items-center gap-0.5 font-semibold text-[#2D6200] dark:text-[#70E000]">
                                <AppIcon name="ui.check" size={12} />
                                {copy.acceptedStatus}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#111412]/[0.08] dark:border-white/[0.08]">
                        {onDeclineInvite && !isExpired && (
                          <button
                            type="button"
                            onClick={() => void onDeclineInvite(inv.id)}
                            aria-label={copy.declineInvite}
                            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5]/75 dark:bg-[#0B0D0E]/75 px-3 py-2 text-[11px] font-bold text-[#555E58] dark:text-[#92999A] hover:border-[#111412]/25 dark:hover:border-white/25 hover:text-[#141815] dark:hover:text-[#F5F7F5] transition-colors cursor-pointer"
                          >
                            <AppIcon name="ui.close" size={14} />
                            <span>{copy.declineInvite}</span>
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={isExpired || isFull || isBusy}
                          onClick={() => void handleAcceptClick(inv)}
                          className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-[10px] px-4 py-2 text-xs font-extrabold cursor-pointer transition-all ${
                            isExpired || isFull
                              ? 'border border-[#111412]/10 dark:border-white/10 bg-white dark:bg-[#181C1E] text-[#555E58] dark:text-[#92999A] opacity-60 cursor-not-allowed'
                              : 'fenzo-wp-launch-btn'
                          }`}
                        >
                          {isBusy ? (
                            <FenzoHexagonLoader size="xs" showLabel={false} showDots={false} />
                          ) : (
                            <AppIcon name="media.play" size={14} filled stateMotion="play" />
                          )}
                          <span>
                            {isExpired
                              ? copy.expiredBadge
                              : isFull
                              ? copy.fullBadge
                              : copy.acceptAndWatch}
                          </span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recently Watched Sessions — Compact Filmstrip Style */}
      <div className="fenzo-wp-panel overflow-hidden">
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#111412]/[0.08] dark:border-white/[0.08]">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#111412]/12 dark:border-white/12 bg-[#ECEFED] dark:bg-[#202527] text-[#141815] dark:text-[#F5F7F5]">
                <AppIcon name="media.duration" size="xs" tone="active" />
              </span>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-[#141815] dark:text-[#F5F7F5]">
                  {copy.recentRoomsTitle}
                </h3>
                <p className="text-[11px] text-[#555E58] dark:text-[#92999A]">{copy.featuredTitlesTitle}</p>
              </div>
            </div>

            <span className="font-mono-tabular text-xs font-bold text-[#555E58] dark:text-[#92999A]">
              {history.length}
            </span>
          </div>

          {history.length === 0 ? (
            <div className="fenzo-wp-well mt-4 flex flex-col items-center justify-center gap-2.5 px-4 py-7 text-center">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-[11px] border border-[#111412]/10 dark:border-white/10 bg-white dark:bg-[#181C1E] text-[#555E58] dark:text-[#92999A]">
                <AppIcon name="nav.movies" size="xs" />
              </span>
              <p className="max-w-xs text-xs text-[#555E58] dark:text-[#92999A] leading-relaxed">
                {copy.recentRoomsEmpty}
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              {history.slice(0, compact ? 4 : 8).map((item) => {
                const media = CATALOG.find((m) => m.id === item.mediaId) ?? CATALOG[0];
                const isEnded = item.status === 'ended';

                return (
                  <div
                    key={`${item.roomId}-${item.joinedAt}`}
                    className="group relative flex items-center justify-between gap-3 rounded-[12px] border border-[#111412]/[0.07] dark:border-white/[0.07] bg-[#F4F6F5] dark:bg-[#111416] p-2.5 transition-all hover:border-[#70E000]/35 hover:bg-white dark:hover:bg-[#181C1E]"
                  >
                    {/* Subtle side spine indicator */}
                    <span
                      aria-hidden="true"
                      className={`h-10 w-1 shrink-0 rounded-full transition-colors ${
                        isEnded ? 'bg-[#111412]/15 dark:bg-white/15' : 'bg-[#70E000]/75 group-hover:bg-[#70E000]'
                      }`}
                    />

                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="h-14 w-10 shrink-0 overflow-hidden rounded-[8px] border border-[#111412]/12 dark:border-white/12 bg-[#F4F6F5] dark:bg-[#0B0D0E]">
                        <MediaImage
                          src={media.poster}
                          alt={tText(media.title, language)}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-xs sm:text-[13px] font-bold text-[#141815] dark:text-[#F5F7F5] truncate">
                            {item.roomName}
                          </p>
                          {!isEnded && (
                            <AppIcon name="ui.ai" size={12} tone="active" className="shrink-0" />
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-[#555E58] dark:text-[#92999A] flex flex-wrap items-center gap-x-1.5">
                          <span className="text-[#141815]/85 dark:text-[#F5F7F5]/85">{tText(media.title, language)}</span>
                          <span aria-hidden="true">·</span>
                          <span className={isEnded ? 'text-[#555E58] dark:text-[#92999A]' : 'text-[#2D6200] dark:text-[#70E000] font-semibold'}>
                            {joinCopy.statusLabels[item.status]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatRelativeTimestamp(item.joinedAt, language)}</span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRejoinRoom(item.code)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-[9px] border border-[#111412]/12 dark:border-white/12 bg-[#ECEFED] dark:bg-[#202527] px-3 py-2 text-[11px] font-bold text-[#141815] dark:text-[#F5F7F5] transition-colors hover:border-[#70E000]/55 hover:text-[#2D6200] dark:hover:text-[#70E000] cursor-pointer"
                    >
                      <AppIcon name="ui.reset" size={12} />
                      <span>{copy.rejoinRoom}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
