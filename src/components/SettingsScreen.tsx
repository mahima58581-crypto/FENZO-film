import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, RotateCcw, Trash2 } from 'lucide-react';
import {
  AudioLang,
  isRtlLanguage,
  Language,
  SubtitleLang,
  SubtitleSize,
  UserPreferences,
  VideoQuality,
} from '../types/streaming';
import { UI_COPY } from '../i18n/translations';

interface SettingsScreenProps {
  preferences: UserPreferences;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onReplaySplash: () => void;
  onClearHistory: () => void;
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  preferences,
  onUpdatePreferences,
  onReplaySplash,
  onClearHistory,
  onBack,
}) => {
  const language: Language = preferences.language;
  const copy = UI_COPY[language].settings;
  const playerCopy = UI_COPY[language].player;
  const isRtl = isRtlLanguage(language);
  const [clearedFeedback, setClearedFeedback] = useState(false);

  const handleClear = () => {
    onClearHistory();
    setClearedFeedback(true);
    window.setTimeout(() => setClearedFeedback(false), 2400);
  };

  const ToggleSwitch: React.FC<{ checked: boolean; onChange: (val: boolean) => void; label: string }> = ({
    checked,
    onChange,
    label,
  }) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] ${
        checked ? 'bg-[#FFD000]' : 'bg-[#081A38] ring-1 ring-[#12366A]'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full transition-transform duration-200 ${
          checked ? 'bg-[#081A38]' : 'bg-[#F8FAFC]'
        } ${
          checked
            ? isRtl
              ? '-translate-x-6'
              : 'translate-x-6'
            : isRtl
            ? '-translate-x-1'
            : 'translate-x-1'
        }`}
      />
    </button>
  );

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-10 pt-8 pb-28 md:pb-16">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#0A1020] hover:bg-[#FFD000] text-sm font-medium text-[#F8FAFC] hover:text-[#081A38] ring-1 ring-[#12366A] hover:ring-[#FFEB38] transition-colors cursor-pointer"
      >
        {isRtl ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
        <span>{UI_COPY[language].details.back}</span>
      </button>

      <div className="mt-6 border-b border-[#12366A] pb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC]">{copy.title}</h1>
        <p className="mt-1.5 text-sm text-[#A9B6CA]">{copy.subtitle}</p>
      </div>

      <div className="mt-8 space-y-8">
        <section className="rounded-3xl bg-[#0A1020] p-5 sm:p-6 ring-1 ring-[#12366A] space-y-4">
          <h2 className="text-base font-semibold text-[#FFD000]">{copy.languageSection}</h2>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#F8FAFC]">{copy.interfaceLanguage}</p>
              <p className="mt-0.5 text-xs text-[#A9B6CA]">{copy.interfaceLanguageDesc}</p>
            </div>
            <div className="inline-flex flex-wrap items-center rounded-xl bg-[#081A38] p-1 ring-1 ring-[#12366A] self-start sm:self-auto">
              <button
                type="button"
                onClick={() => onUpdatePreferences({ language: 'en' })}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  preferences.language === 'en'
                    ? 'bg-[#FFD000] text-[#081A38]'
                    : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
                }`}
              >
                English (LTR)
              </button>
              <button
                type="button"
                onClick={() => onUpdatePreferences({ language: 'ar' })}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  preferences.language === 'ar'
                    ? 'bg-[#FFD000] text-[#081A38]'
                    : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
                }`}
              >
                العربية (RTL)
              </button>
              <button
                type="button"
                onClick={() => onUpdatePreferences({ language: 'fa' })}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  preferences.language === 'fa'
                    ? 'bg-[#FFD000] text-[#081A38]'
                    : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
                }`}
              >
                فارسی (RTL)
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-[#0A1020] p-5 sm:p-6 ring-1 ring-[#12366A] space-y-5">
          <h2 className="text-base font-semibold text-[#FFD000]">{copy.playbackSection}</h2>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#F8FAFC]">{copy.defaultQuality}</p>
            <div className="inline-flex rounded-xl bg-[#081A38] p-1 ring-1 ring-[#12366A] self-start sm:self-auto">
              {(['4K UHD', '1080p HD', '720p'] as VideoQuality[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onUpdatePreferences({ defaultQuality: q })}
                  className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold font-mono-tabular transition-colors cursor-pointer ${
                    preferences.defaultQuality === q
                      ? 'bg-[#FFD000] text-[#081A38]'
                      : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#12366A] pt-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#F8FAFC]">{copy.autoplayNext}</p>
              <p className="mt-0.5 text-xs text-[#A9B6CA]">{copy.autoplayNextDesc}</p>
            </div>
            <ToggleSwitch
              checked={preferences.autoplayNext}
              onChange={(val) => onUpdatePreferences({ autoplayNext: val })}
              label={copy.autoplayNext}
            />
          </div>

          <div className="border-t border-[#12366A] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#F8FAFC]">{copy.defaultSpeed}</p>
            <div className="inline-flex rounded-xl bg-[#081A38] p-1 ring-1 ring-[#12366A] self-start sm:self-auto">
              {[1, 1.25, 1.5].map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => onUpdatePreferences({ defaultSpeed: spd })}
                  className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold font-mono-tabular transition-colors cursor-pointer ${
                    preferences.defaultSpeed === spd
                      ? 'bg-[#FFD000] text-[#081A38]'
                      : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-[#0A1020] p-5 sm:p-6 ring-1 ring-[#12366A] space-y-5">
          <h2 className="text-base font-semibold text-[#FFD000]">{copy.subtitlesAudioSection}</h2>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#F8FAFC]">{copy.defaultSubtitles}</p>
            <div className="inline-flex flex-wrap rounded-xl bg-[#081A38] p-1 ring-1 ring-[#12366A] self-start sm:self-auto">
              {(
                [
                  { id: 'off', label: playerCopy.off },
                  { id: 'en', label: playerCopy.english },
                  { id: 'ar', label: playerCopy.arabic },
                  { id: 'fr', label: playerCopy.french },
                ] as { id: SubtitleLang; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdatePreferences({ subtitleLang: opt.id })}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    preferences.subtitleLang === opt.id
                      ? 'bg-[#FFD000] text-[#081A38]'
                      : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#12366A] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#F8FAFC]">{copy.subtitleSize}</p>
            <div className="inline-flex rounded-xl bg-[#081A38] p-1 ring-1 ring-[#12366A] self-start sm:self-auto">
              {(
                [
                  { id: 'small', label: copy.small },
                  { id: 'medium', label: copy.medium },
                  { id: 'large', label: copy.large },
                ] as { id: SubtitleSize; label: string }[]
              ).map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => onUpdatePreferences({ subtitleSize: sz.id })}
                  className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    preferences.subtitleSize === sz.id
                      ? 'bg-[#FFD000] text-[#081A38]'
                      : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[#12366A] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#F8FAFC]">{copy.preferredAudio}</p>
            <div className="inline-flex rounded-xl bg-[#081A38] p-1 ring-1 ring-[#12366A] self-start sm:self-auto">
              {(
                [
                  { id: 'en', label: playerCopy.english },
                  { id: 'ar', label: playerCopy.arabic },
                  { id: 'orig', label: playerCopy.original },
                ] as { id: AudioLang; label: string }[]
              ).map((au) => (
                <button
                  key={au.id}
                  type="button"
                  onClick={() => onUpdatePreferences({ audioLang: au.id })}
                  className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    preferences.audioLang === au.id
                      ? 'bg-[#FFD000] text-[#081A38]'
                      : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
                  }`}
                >
                  {au.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-[#0A1020] p-5 sm:p-6 ring-1 ring-[#12366A] space-y-5">
          <h2 className="text-base font-semibold text-[#FFD000]">{copy.notificationsSection}</h2>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#F8FAFC]">{copy.newReleases}</p>
              <p className="mt-0.5 text-xs text-[#A9B6CA]">{copy.newReleasesDesc}</p>
            </div>
            <ToggleSwitch
              checked={preferences.notifyNewReleases}
              onChange={(val) => onUpdatePreferences({ notifyNewReleases: val })}
              label={copy.newReleases}
            />
          </div>

          <div className="border-t border-[#12366A] pt-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#F8FAFC]">{copy.continueReminders}</p>
              <p className="mt-0.5 text-xs text-[#A9B6CA]">{copy.continueRemindersDesc}</p>
            </div>
            <ToggleSwitch
              checked={preferences.notifyContinueWatching}
              onChange={(val) => onUpdatePreferences({ notifyContinueWatching: val })}
              label={copy.continueReminders}
            />
          </div>

          <div className="border-t border-[#12366A] pt-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#F8FAFC]">{copy.recommendations}</p>
              <p className="mt-0.5 text-xs text-[#A9B6CA]">{copy.recommendationsDesc}</p>
            </div>
            <ToggleSwitch
              checked={preferences.notifyRecommendations}
              onChange={(val) => onUpdatePreferences({ notifyRecommendations: val })}
              label={copy.recommendations}
            />
          </div>
        </section>

        <section className="rounded-3xl bg-[#0A1020] p-5 sm:p-6 ring-1 ring-[#12366A] space-y-5">
          <h2 className="text-base font-semibold text-[#FFD000]">{copy.experienceSection}</h2>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#F8FAFC]">{copy.replaySplash}</p>
              <p className="mt-0.5 text-xs text-[#A9B6CA]">{copy.replaySplashDesc}</p>
            </div>
            <button
              type="button"
              onClick={onReplaySplash}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#12366A] hover:bg-[#FFD000] text-xs font-semibold text-[#F8FAFC] hover:text-[#081A38] ring-1 ring-[#FFD000]/30 transition-colors self-start sm:self-auto cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{copy.replaySplash}</span>
            </button>
          </div>

          <div className="border-t border-[#12366A] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#F8FAFC]">{copy.clearAllHistory}</p>
              <p className="mt-0.5 text-xs text-[#A9B6CA]">{copy.clearAllHistoryDesc}</p>
            </div>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#12366A] hover:bg-[#FFD000] text-xs font-semibold text-[#F8FAFC] hover:text-[#081A38] ring-1 ring-[#FFD000]/30 transition-colors self-start sm:self-auto cursor-pointer"
            >
              {clearedFeedback ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>{copy.clearedToast}</span>
                </>
              ) : (
                <>
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{copy.clearAllHistory}</span>
                </>
              )}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
