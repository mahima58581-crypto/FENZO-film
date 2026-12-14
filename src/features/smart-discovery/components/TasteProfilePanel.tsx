import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { RotateCcw, SlidersHorizontal, Sparkles, UserCheck } from 'lucide-react';
import { Language, tText } from '../../../types/streaming';
import { DEMO_USERS, DISCOVERY_COPY } from '../data/copy';
import { AffinityEntry, UserTasteProfile } from '../types';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface TasteProfilePanelProps {
  language: Language;
  profile: UserTasteProfile;
  activeUserId: string;
  defaultUserId: string;
  onSelectDemoUser: (userId: string) => void;
  onOpenOnboarding: () => void;
  onResetProfile: () => void;
}

const AffinityList: React.FC<{
  title: string;
  entries: AffinityEntry[];
  language: Language;
  emptyFallback: string;
  showBars?: boolean;
}> = ({ title, entries, language, emptyFallback, showBars = false }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="rounded-2xl bg-[#F5F5F7] dark:bg-[#101114]/85 p-5 ring-1 ring-[#9D9FA8]/25">
      <h3 className="text-xs font-semibold tracking-[0.12em] uppercase text-[#3E414A] dark:text-[#70E000]">
        {title}
      </h3>

      {entries.length === 0 ? (
        <p className="mt-3 text-xs text-[#9D9FA8] leading-relaxed">
          {emptyFallback}
        </p>
      ) : (
        <ul className="mt-3.5 space-y-3">
          {entries.map((entry, idx) => (
            <li key={entry.id}>
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="font-medium text-[#101114] dark:text-[#F5F5F7] truncate">
                  {tText(entry.label, language)}
                </span>
                <span className="text-[11px] font-mono-tabular text-[#9D9FA8] shrink-0">
                  #{idx + 1}
                </span>
              </div>
              {showBars && (
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#3E414A]/18 dark:bg-[#191A1F]">
                  <motion.div
                    initial={prefersReducedMotion ? false : { scaleX: 0 }}
                    animate={{ scaleX: entry.normalizedStrength }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="h-full w-full origin-left rtl:origin-right rounded-full bg-gradient-to-r from-[#9D9FA8] to-[#70E000]"
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export const TasteProfilePanel: React.FC<TasteProfilePanelProps> = ({
  language,
  profile,
  activeUserId,
  defaultUserId,
  onSelectDemoUser,
  onOpenOnboarding,
  onResetProfile,
}) => {
  const copy = DISCOVERY_COPY[language].profile;

  return (
    <section
      aria-labelledby="taste-profile-heading"
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-10 sm:pt-12"
    >
      <div className="fenzo-surface rounded-3xl p-6 sm:p-8">
        {/* Header + Multi-User Demo Profile Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 pb-6 border-b border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[#3E414A] dark:text-[#70E000]">
              <span className="tracking-[0.16em] uppercase">{copy.kicker}</span>
              <span aria-hidden="true" className="text-[#9D9FA8]">
                ·
              </span>
              <span className="font-mono-tabular text-[#3E414A] dark:text-[#70E000]">
                {profile.signalCount} {copy.signalsRecordedLabel}
              </span>
            </div>
            <h2
              id="taste-profile-heading"
              className="mt-2 text-xl sm:text-3xl font-bold tracking-tight text-[#101114] dark:text-[#F5F5F7]"
            >
              {copy.title}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#191A1F]/80 dark:text-[#9D9FA8] leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 shrink-0">
            {/* Local Demo User Switcher */}
            <div
              className="inline-flex items-center gap-1 rounded-[12px] bg-[#191A1F] p-1 border border-[#9D9FA8]/30"
              role="group"
              aria-label={copy.profileSwitcherLabel}
            >
              {DEMO_USERS.map((option, idx) => {
                const targetId = idx === 0 ? defaultUserId : option.userId;
                const selected = activeUserId === targetId;
                return (
                  <MagneticButton
                    key={option.userId}
                    type="button"
                    variant="custom"
                    magneticStrength="subtle"
                    maxOffset={3}
                    aria-pressed={selected}
                    onClick={() => onSelectDemoUser(targetId)}
                    className={`fenzo-btn fenzo-btn-chip fenzo-btn-on-dark min-h-[36px] px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                      selected ? 'is-active' : ''
                    }`}
                  >
                    <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{tText(option.label, language)}</span>
                  </MagneticButton>
                );
              })}
            </div>

            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="medium"
              onClick={onOpenOnboarding}
              className="fenzo-btn fenzo-btn-secondary min-h-[40px] px-4 py-2 text-xs font-semibold whitespace-nowrap"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.editTasteCta}</span>
            </MagneticButton>

            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="subtle"
              onClick={onResetProfile}
              className="fenzo-btn fenzo-btn-outline min-h-[40px] px-3.5 py-2 text-xs font-medium whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.resetProfileCta}</span>
            </MagneticButton>
          </div>
        </div>

        {/* Insufficient Activity Onboarding Callout OR Live Taste Profile */}
        {!profile.hasSufficientActivity ? (
          <div className="mt-6 rounded-2xl bg-[#F5F5F7] dark:bg-[#101114]/90 p-6 sm:p-8 ring-1 ring-[#9D9FA8]/30 dark:ring-[#9D9FA8]/28 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#3E414A] dark:text-[#70E000]">
                <Sparkles className="h-4 w-4 text-[#3E414A] dark:text-[#70E000]" aria-hidden="true" />
                <span>{copy.insufficientTitle}</span>
              </div>
              <p className="mt-2.5 text-sm text-[#191A1F]/80 dark:text-[#9D9FA8] leading-relaxed">
                {copy.insufficientBody}
              </p>
            </div>

            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="strong"
              onClick={onOpenOnboarding}
              className="fenzo-btn fenzo-btn-primary min-h-[46px] px-6 py-2.5 text-sm shrink-0"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{copy.startOnboardingCta}</span>
            </MagneticButton>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <AffinityList
                title={copy.topGenresTitle}
                entries={profile.topGenres}
                language={language}
                emptyFallback={copy.emptyCategoryFallback}
                showBars
              />
              <AffinityList
                title={copy.topActorsTitle}
                entries={profile.topActors}
                language={language}
                emptyFallback={copy.emptyCategoryFallback}
                showBars
              />
              <AffinityList
                title={copy.topDirectorsTitle}
                entries={profile.topDirectors}
                language={language}
                emptyFallback={copy.emptyCategoryFallback}
                showBars
              />
              <AffinityList
                title={copy.languagesTitle}
                entries={profile.preferredLanguages}
                language={language}
                emptyFallback={copy.emptyCategoryFallback}
                showBars
              />
              <AffinityList
                title={copy.evolvingTitle}
                entries={
                  profile.recentInterests.length > 0 ? profile.recentInterests : profile.topTags
                }
                language={language}
                emptyFallback={copy.emptyCategoryFallback}
                showBars
              />
            </div>

            <p className="text-[11px] text-[#9D9FA8]">{copy.relativeScaleNote}</p>
          </div>
        )}
      </div>
    </section>
  );
};
