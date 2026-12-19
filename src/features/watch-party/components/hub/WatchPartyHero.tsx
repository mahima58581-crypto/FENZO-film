import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../../components/icons';
import { Language, MediaItem, tText } from '../../../../types/streaming';
import { MediaImage } from '../../../../components/MediaImage';
import { WatchPartyViewerIdentity } from '../../types/watchParty';
import { DEMO_FRIENDS } from '../../data/watchPartyDemoData';
import { WATCH_PARTY_COPY } from '../../utils/watchPartyCopy';
import { ParticipantAvatar } from '../ParticipantAvatar';

interface WatchPartyHeroProps {
  language: Language;
  viewer: WatchPartyViewerIdentity;
  featuredMedia: MediaItem | null;
  activeInvitesCount: number;
  copiedViewerId: boolean;
  onCopyViewerId: () => void;
  onCreatePartyClick: () => void;
  onExploreSessionsClick: () => void;
  onJoinRoomClick: () => void;
  onBackClick: () => void;
}

export const WatchPartyHero: React.FC<WatchPartyHeroProps> = ({
  language,
  viewer,
  featuredMedia,
  activeInvitesCount,
  copiedViewerId,
  onCopyViewerId,
  onCreatePartyClick,
  onExploreSessionsClick,
  onJoinRoomClick,
  onBackClick,
}) => {
  const copy = WATCH_PARTY_COPY[language];
  const hubCopy = copy.hub;
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b border-[#111412]/[0.08] dark:border-white/[0.08] bg-[#F4F6F5] dark:bg-[#0B0D0E]">
      {/* Multi-layered obsidian & emerald atmospheric lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_68%_60%_at_18%_-5%,rgba(112,224,0,0.14),transparent_60%),radial-gradient(ellipse_55%_50%_at_86%_18%,rgba(245,247,245,0.05),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="fenzo-wp-ambient-glow pointer-events-none absolute -top-32 start-1/4 h-72 w-72 rounded-full bg-[#70E000]/10 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px fenzo-wp-metallic-line opacity-60"
      />

      <div className="relative fenzo-shell pt-6 pb-8 sm:pt-8 sm:pb-11">
        {/* Top Utility Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBackClick}
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#111412]/10 dark:border-white/10 bg-white/80 dark:bg-[#181C1E]/80 px-3.5 py-2 text-xs font-semibold text-[#141815] dark:text-[#F5F7F5] transition-colors hover:border-[#70E000]/50 hover:text-[#2D6200] dark:hover:text-[#70E000] cursor-pointer"
            >
              <AppIcon name="ui.back" size={14} className="rtl:rotate-180" />
              <span>{copy.common.back}</span>
            </button>

            <span className="inline-flex items-center gap-2 rounded-[10px] border border-[#70E000]/25 bg-[#F4F6F5]/90 dark:bg-[#111416]/90 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#2D6200] dark:text-[#70E000]">
              <AppIcon name="media.radio" size={12} />
              <span>{hubCopy.heroEyebrow}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Viewer ID Copy Action */}
            <button
              type="button"
              onClick={onCopyViewerId}
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#111412]/10 dark:border-white/10 bg-white/85 dark:bg-[#181C1E]/85 px-3.5 py-2 text-xs transition-colors hover:border-[#70E000]/45 cursor-pointer"
            >
              <span className="text-[#555E58] dark:text-[#92999A]">{hubCopy.yourIdLabel}:</span>
              <span className="font-mono-tabular font-bold text-[#2D6200] dark:text-[#70E000] max-w-[155px] truncate">
                {viewer.userId}
              </span>
              {copiedViewerId ? (
                <AppIcon name="ui.check" size={14} tone="active" />
              ) : (
                <AppIcon name="party.copyCode" size={14} className="text-[#555E58] dark:text-[#92999A]" />
              )}
            </button>

            <button
              type="button"
              onClick={onJoinRoomClick}
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#111412]/15 dark:border-white/15 bg-[#ECEFED]/85 dark:bg-[#202527]/85 px-3.5 py-2 text-xs font-bold text-[#141815] dark:text-[#F5F7F5] transition-colors hover:border-[#70E000]/50 hover:bg-[#ECEFED] dark:hover:bg-[#202527] cursor-pointer"
            >
              <AppIcon name="party.code" size={14} tone="active" />
              <span>{copy.common.joinRoom}</span>
            </button>
          </div>
        </div>

        {/* Main Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Editorial Copy & Dual CTAs */}
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-5"
          >
            <h1 className="text-[clamp(1.95rem,3.8vw,3.35rem)] font-black tracking-tight leading-[1.18] text-[#141815] dark:text-[#F5F7F5]">
              <span className="block">{hubCopy.heroHeadlineLine1}</span>
              <span className="block mt-1 bg-gradient-to-r from-[#F5F7F5] via-[#E5F7D4] to-[#70E000] bg-clip-text text-transparent">
                {hubCopy.heroHeadlineLine2}
              </span>
            </h1>

            <p className="max-w-2xl text-sm sm:text-[15px] text-[#555E58] dark:text-[#92999A] leading-[1.75]">
              {hubCopy.heroSubtitle}
            </p>

            {/* Hero Primary & Secondary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onCreatePartyClick}
                className="fenzo-wp-launch-btn inline-flex items-center justify-center gap-2.5 rounded-[12px] px-6 py-3.5 text-sm font-extrabold cursor-pointer"
              >
                <AppIcon name="ui.plus" size="xs" />
                <span>{hubCopy.heroCreateCta}</span>
              </button>

              <button
                type="button"
                onClick={onExploreSessionsClick}
                className="inline-flex items-center justify-center gap-2.5 rounded-[12px] border border-[#111412]/14 dark:border-white/14 bg-white/90 dark:bg-[#181C1E]/90 px-5 py-3.5 text-sm font-bold text-[#141815] dark:text-[#F5F7F5] transition-all hover:border-[#70E000]/45 hover:bg-[#ECEFED] dark:hover:bg-[#202527] cursor-pointer"
              >
                <AppIcon name="profile.history" size="xs" tone="active" />
                <span>{hubCopy.heroExploreSessionsCta}</span>
                {activeInvitesCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-[6px] bg-[#70E000]/18 border border-[#70E000]/45 px-1.5 font-mono-tabular text-[11px] font-extrabold text-[#2D6200] dark:text-[#70E000]">
                    {activeInvitesCount}
                  </span>
                )}
              </button>
            </div>
          </motion.div>

          {/* Compact Cinematic Social Preview Card */}
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.48, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="fenzo-wp-panel-gold overflow-hidden p-4 sm:p-5">
              {/* Atmospheric backdrop vignette */}
              {featuredMedia && (
                <div className="relative h-36 sm:h-40 w-full overflow-hidden rounded-[12px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5] dark:bg-[#0B0D0E]">
                  <MediaImage
                    src={featuredMedia.backdrop}
                    alt={tText(featuredMedia.title, language)}
                    className="h-full w-full object-cover opacity-75"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0B0D0E] via-[#0B0D0E]/45 to-transparent"
                  />

                  {/* Top live sync badge */}
                  <div className="absolute top-3 start-3 end-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#70E000]/40 bg-[#F4F6F5]/85 dark:bg-[#0B0D0E]/85 px-2.5 py-1 text-[10px] font-bold text-[#2D6200] dark:text-[#70E000] backdrop-blur-md">
                      <AppIcon name="ui.ai" size={12} />
                      <span>{hubCopy.heroSyncBadge}</span>
                    </span>

                    {/* Equalizer visual indicator */}
                    <div
                      aria-hidden="true"
                      className="flex h-6 items-end gap-0.5 rounded-[7px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5]/80 dark:bg-[#0B0D0E]/80 px-2 py-1.5"
                    >
                      <span className="fenzo-wp-eq-bar h-2.5 w-0.5 rounded-full bg-[#70E000]" />
                      <span
                        className="fenzo-wp-eq-bar h-3.5 w-0.5 rounded-full bg-[#70E000]"
                        style={{ animationDelay: '0.22s' }}
                      />
                      <span
                        className="fenzo-wp-eq-bar h-2 w-0.5 rounded-full bg-[#70E000]"
                        style={{ animationDelay: '0.45s' }}
                      />
                    </div>
                  </div>

                  {/* Bottom preview title & play accent */}
                  <div className="absolute bottom-3 start-3 end-3 flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#555E58] dark:text-[#92999A]">
                        {hubCopy.heroLivePreviewCaption}
                      </p>
                      <p className="mt-0.5 text-sm sm:text-base font-extrabold text-[#141815] dark:text-[#F5F7F5] truncate">
                        {tText(featuredMedia.title, language)}
                      </p>
                    </div>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#70E000] text-[#0B0D0E] shadow-[0_0_20px_rgba(112,224,0,0.45)]">
                      <AppIcon name="media.play" size={14} filled stateMotion="play" />
                    </span>
                  </div>
                </div>
              )}

              {/* Synchronized viewers bar */}
              <div className="mt-3.5 flex items-center justify-between gap-3 rounded-[11px] bg-[#F4F6F5]/95 dark:bg-[#111416]/95 border border-[#111412]/[0.08] dark:border-white/[0.08] px-3.5 py-2.5">
                <div className="flex items-center -space-x-2 rtl:space-x-reverse">
                  <div className="relative z-30">
                    <ParticipantAvatar
                      name={viewer.name}
                      avatarUrl={viewer.avatarUrl}
                      isHost
                      size="sm"
                    />
                  </div>
                  {DEMO_FRIENDS.slice(0, 3).map((f, idx) => (
                    <div key={f.id} style={{ zIndex: 20 - idx }} className="relative">
                      <ParticipantAvatar
                        name={f.name}
                        isOnline={f.online}
                        size="sm"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#555E58] dark:text-[#92999A]">
                  <AppIcon name="party.participants" size={14} tone="active" />
                  <span className="text-[#141815] dark:text-[#F5F7F5] font-mono-tabular">
                    {DEMO_FRIENDS.filter((f) => f.online).length + 1}
                  </span>
                  <span>{copy.common.online}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
