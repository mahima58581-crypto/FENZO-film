import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { RotateCcw, SlidersHorizontal, Sparkles, UserCheck } from 'lucide-react';
import { Language, tText } from '../../../types/streaming';
import { DEMO_USERS, DISCOVERY_COPY } from '../data/copy';
import { AffinityEntry, UserTasteProfile } from '../types';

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
    <div className="rounded-2xl bg-[#050B16]/85 p-5 ring-1 ring-[#12366A]">
      <h3 className="text-xs font-semibold tracking-[0.12em] uppercase text-[#FFD000]">
        {title}
      </h3>

      {entries.length === 0 ? (
        <p className="mt-3 text-xs text-[#A9B6CA] leading-relaxed">{emptyFallback}</p>
      ) : (
        <ul className="mt-3.5 space-y-3">
          {entries.map((entry, idx) => (
            <li key={entry.id}>
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="font-medium text-[#F8FAFC] truncate">
                  {tText(entry.label, language)}
                </span>
                <span className="text-[11px] font-mono-tabular text-[#A9B6CA] shrink-0">
                  #{idx + 1}
                </span>
              </div>
              {showBars && (
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#12366A]/75">
                  <motion.div
                    initial={prefersReducedMotion ? false : { scaleX: 0 }}
                    animate={{ scaleX: entry.normalizedStrength }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="h-full w-full origin-left rtl:origin-right rounded-full bg-gradient-to-r from-[#FFD000] to-[#FFEB38]"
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
      <div className="rounded-3xl bg-gradient-to-br from-[#081A38] via-[#081A38]/95 to-[#050B16] p-6 sm:p-8 ring-1 ring-[#12366A] shadow-[0_24px_60px_-24px_rgba(5,11,22,0.95)]">
        {/* Header + Multi-User Demo Profile Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 pb-6 border-b border-[#12366A]/85">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[#FFD000]">
              <span className="tracking-[0.16em] uppercase">{copy.kicker}</span>
              <span aria-hidden="true" className="text-[#FFD000]/45">
                ·
              </span>
              <span className="font-mono-tabular text-[#FFEB38]">
                {profile.signalCount} {copy.signalsRecordedLabel}
              </span>
            </div>
            <h2
              id="taste-profile-heading"
              className="mt-2 text-xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC]"
              style={{ textWrap: 'balance' }}
            >
              {copy.title}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#A9B6CA] leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 shrink-0">
            {/* Local Demo User Switcher */}
            <div
              className="inline-flex items-center rounded-xl bg-[#050B16] p-1 ring-1 ring-[#12366A]"
              role="group"
              aria-label={copy.profileSwitcherLabel}
            >
              {DEMO_USERS.map((option, idx) => {
                const targetId = idx === 0 ? defaultUserId : option.userId;
                const selected = activeUserId === targetId;
                return (
                  <button
                    key={option.userId}
                    type="button"
                    onClick={() => onSelectDemoUser(targetId)}
                    className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      selected
                        ? 'bg-[#FFD000] text-[#081A38]'
                        : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{tText(option.label, language)}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenOnboarding}
              className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#12366A] hover:bg-[#FFD000] text-xs font-semibold text-[#F8FAFC] hover:text-[#081A38] ring-1 ring-[#FFD000]/30 transition-colors whitespace-nowrap cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.editTasteCta}</span>
            </button>

            <button
              type="button"
              onClick={onResetProfile}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#050B16] hover:bg-[#12366A]/65 text-xs font-medium text-[#A9B6CA] hover:text-[#F8FAFC] ring-1 ring-[#12366A] transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.resetProfileCta}</span>
            </button>
          </div>
        </div>

        {/* Insufficient Activity Onboarding Callout OR Live Taste Profile */}
        {!profile.hasSufficientActivity ? (
          <div className="mt-6 rounded-2xl bg-[#050B16]/90 p-6 sm:p-8 ring-1 ring-[#FFD000]/35 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFD000]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{copy.insufficientTitle}</span>
              </div>
              <p className="mt-2.5 text-sm text-[#A9B6CA] leading-relaxed">
                {copy.insufficientBody}
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenOnboarding}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FFD000] to-[#FFEB38] hover:brightness-105 text-sm font-bold text-[#081A38] shadow-[0_10px_28px_-8px_rgba(255,208,0,0.45)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{copy.startOnboardingCta}</span>
            </button>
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

            <p className="text-[11px] text-[#A9B6CA]/80">{copy.relativeScaleNote}</p>
          </div>
        )}
      </div>
    </section>
  );
};
