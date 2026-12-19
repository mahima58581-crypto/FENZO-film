import React, { useState } from 'react';
import { AppIcon } from './icons';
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
import { ThemeSwitcher } from '../features/theme/components/ThemeSwitcher';
import { ResolvedTheme, ThemePreference } from '../features/theme/models/themeModel';
import { RatingSystemId } from '../features/content-rating/models/contentRatingModel';
import { MagneticButton } from './ui/MagneticButton';

interface SettingsScreenProps {
  preferences: UserPreferences;
  themePreference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  ratingSystem: RatingSystemId;
  onChangeThemePreference: (pref: ThemePreference) => void;
  onChangeRatingSystem: (sys: RatingSystemId) => void;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onReplaySplash: () => void;
  onClearHistory: () => void;
  onOpenReleaseCalendar?: () => void;
  onBack: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  preferences,
  themePreference,
  resolvedTheme,
  onChangeThemePreference,
  onUpdatePreferences,
  onReplaySplash,
  onClearHistory,
  onOpenReleaseCalendar,
  onBack,
}) => {
  const language: Language = preferences.language;
  const copy = UI_COPY[language].settings;
  const playerCopy = UI_COPY[language].player;
  const isRtl = isRtlLanguage(language);
  const [clearedFeedback, setClearedFeedback] = useState(false);

  const appearanceTitle =
    language === 'ar'
      ? 'المظهر'
      : language === 'fa'
      ? 'ظاهر برنامه'
      : 'Appearance';
  const themeLabel =
    language === 'ar' ? 'سمة الواجهة' : language === 'fa' ? 'تم و ظاهر' : 'Interface Theme';
  const themeDesc =
    language === 'ar'
      ? 'اختر بين المظهر الداكن أو الفاتح أو مظهر النظام.'
      : language === 'fa'
      ? 'بین حالت سیستم، روشن یا تیره انتخاب کنید.'
      : 'Choose between System, Light, or Dark theme.';
  const releaseCalendarTitle =
    language === 'ar'
      ? 'تقويم الإصدارات'
      : language === 'fa'
      ? 'تقویم پخش و اکران'
      : 'Release Calendar';
  const releaseCalendarDesc =
    language === 'ar'
      ? 'تصفح مواعيد الحلقات القادمة والأفلام الجديدة وجدول التذكيرات.'
      : language === 'fa'
      ? 'مشاهده زمان پخش قسمت‌های جدید سریال‌ها، اکران فیلم‌ها و یادآورهای انتشار.'
      : 'Browse upcoming movie premieres, series episode schedules, and release reminders.';
  const openCalendarLabel =
    language === 'ar' ? 'فتح التقويم' : language === 'fa' ? 'مشاهده تقویم' : 'Open Calendar';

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
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-[5px] border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D9FA8] ${
        checked
          ? 'bg-white dark:bg-[#191A1F] border-[#70E000] shadow-[0_0_14px_-4px_rgba(112,224,0,0.45)]'
          : 'bg-[#111412]/12 dark:bg-[#101114] border-[#9D9FA8]/35'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-[3px] transition-transform duration-200 ${
          checked ? 'bg-[#70E000]' : 'bg-[#9D9FA8]'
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
      <MagneticButton
        type="button"
        variant="custom"
        magneticStrength="subtle"
        onClick={onBack}
        className="fenzo-btn fenzo-btn-secondary min-h-[44px] px-4 py-2 text-sm"
      >
        <AppIcon name={isRtl ? 'ui.forward' : 'ui.back'} size="xs" />
        <span>{UI_COPY[language].details.back}</span>
      </MagneticButton>

      <div className="mt-6 border-b border-[#9D9FA8]/25 dark:border-[#9D9FA8]/20 pb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#101114] dark:text-[#F5F5F7]">{copy.title}</h1>
      </div>

      <div className="mt-8 space-y-6">
        <section className="fenzo-surface rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1 rounded-full bg-[#3E414A] dark:bg-[#70E000]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#3E414A] dark:text-[#70E000]">{appearanceTitle}</h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#101114] dark:text-[#F5F5F7]">{themeLabel}</p>
              <p className="mt-0.5 text-xs text-[#555E58] dark:text-[#9D9FA8]">{themeDesc}</p>
            </div>
            <ThemeSwitcher
              language={language}
              preference={themePreference}
              resolvedTheme={resolvedTheme}
              variant="segmented"
              onChangePreference={onChangeThemePreference}
            />
          </div>
        </section>

        <section className="fenzo-surface rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1 rounded-full bg-[#3E414A] dark:bg-[#70E000]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#3E414A] dark:text-[#70E000]">{copy.languageSection}</h2>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#101114] dark:text-[#F5F5F7]">{copy.interfaceLanguage}</p>
              <p className="mt-0.5 text-xs text-[#555E58] dark:text-[#9D9FA8]">{copy.interfaceLanguageDesc}</p>
            </div>
            <div className="inline-flex flex-wrap items-center gap-1 rounded-[6px] bg-[#111412]/8 dark:bg-[#101114] p-1 border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25 self-start sm:self-auto">
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="subtle"
                maxOffset={3}
                aria-pressed={preferences.language === 'en'}
                onClick={() => onUpdatePreferences({ language: 'en' })}
                className={`fenzo-btn fenzo-btn-chip min-h-[40px] px-3.5 text-xs ${
                  preferences.language === 'en'
                    ? 'is-active'
                    : 'border-transparent bg-transparent'
                }`}
              >
                English (LTR)
              </MagneticButton>
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="subtle"
                maxOffset={3}
                aria-pressed={preferences.language === 'ar'}
                onClick={() => onUpdatePreferences({ language: 'ar' })}
                className={`fenzo-btn fenzo-btn-chip min-h-[40px] px-3.5 text-xs ${
                  preferences.language === 'ar'
                    ? 'is-active'
                    : 'border-transparent bg-transparent'
                }`}
              >
                العربية (RTL)
              </MagneticButton>
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="subtle"
                maxOffset={3}
                aria-pressed={preferences.language === 'fa'}
                onClick={() => onUpdatePreferences({ language: 'fa' })}
                className={`fenzo-btn fenzo-btn-chip min-h-[40px] px-3.5 text-xs ${
                  preferences.language === 'fa'
                    ? 'is-active'
                    : 'border-transparent bg-transparent'
                }`}
              >
                فارسی (RTL)
              </MagneticButton>
            </div>
          </div>
        </section>

        <section className="fenzo-surface rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1 rounded-full bg-[#3E414A] dark:bg-[#70E000]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#3E414A] dark:text-[#70E000]">{copy.playbackSection}</h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#101114] dark:text-[#F5F5F7]">{copy.defaultQuality}</p>
            <div className="inline-flex gap-1 rounded-[6px] bg-[#111412]/8 dark:bg-[#101114] p-1 border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25 self-start sm:self-auto">
              {(['4K UHD', '1080p HD', '720p'] as VideoQuality[]).map((q) => (
                <MagneticButton
                  key={q}
                  type="button"
                  variant="custom"
                  magneticStrength="subtle"
                  maxOffset={3}
                  aria-pressed={preferences.defaultQuality === q}
                  onClick={() => onUpdatePreferences({ defaultQuality: q })}
                  className={`fenzo-btn fenzo-btn-chip min-h-[38px] px-3.5 text-xs font-mono-tabular ${
                    preferences.defaultQuality === q
                      ? 'is-active'
                      : 'border-transparent bg-transparent'
                  }`}
                >
                  {q}
                </MagneticButton>
              ))}
            </div>
          </div>

          <div className="border-t border-[#9D9FA8]/20 dark:border-[#9D9FA8]/20 pt-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#101114] dark:text-[#F5F5F7]">{copy.autoplayNext}</p>
              <p className="mt-0.5 text-xs text-[#555E58] dark:text-[#9D9FA8]">{copy.autoplayNextDesc}</p>
            </div>
            <ToggleSwitch
              checked={preferences.autoplayNext}
              onChange={(val) => onUpdatePreferences({ autoplayNext: val })}
              label={copy.autoplayNext}
            />
          </div>

          <div className="border-t border-[#9D9FA8]/20 dark:border-[#9D9FA8]/20 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#101114] dark:text-[#F5F5F7]">{copy.defaultSpeed}</p>
            <div className="inline-flex gap-1 rounded-[6px] bg-[#111412]/8 dark:bg-[#101114] p-1 border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25 self-start sm:self-auto">
              {[1, 1.25, 1.5].map((spd) => (
                <MagneticButton
                  key={spd}
                  type="button"
                  variant="custom"
                  magneticStrength="subtle"
                  maxOffset={3}
                  aria-pressed={preferences.defaultSpeed === spd}
                  onClick={() => onUpdatePreferences({ defaultSpeed: spd })}
                  className={`fenzo-btn fenzo-btn-chip min-h-[38px] px-3.5 text-xs font-mono-tabular ${
                    preferences.defaultSpeed === spd
                      ? 'is-active'
                      : 'border-transparent bg-transparent'
                  }`}
                >
                  {spd}x
                </MagneticButton>
              ))}
            </div>
          </div>
        </section>

        <section className="fenzo-surface rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1 rounded-full bg-[#3E414A] dark:bg-[#70E000]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#3E414A] dark:text-[#70E000]">{copy.subtitlesAudioSection}</h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#101114] dark:text-[#F5F5F7]">{copy.defaultSubtitles}</p>
            <div className="inline-flex flex-wrap gap-1 rounded-[6px] bg-[#111412]/8 dark:bg-[#101114] p-1 border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25 self-start sm:self-auto">
              {(
                [
                  { id: 'off', label: playerCopy.off },
                  { id: 'en', label: playerCopy.english },
                  { id: 'ar', label: playerCopy.arabic },
                  { id: 'fr', label: playerCopy.french },
                ] as { id: SubtitleLang; label: string }[]
              ).map((opt) => (
                <MagneticButton
                  key={opt.id}
                  type="button"
                  variant="custom"
                  magneticStrength="subtle"
                  maxOffset={3}
                  aria-pressed={preferences.subtitleLang === opt.id}
                  onClick={() => onUpdatePreferences({ subtitleLang: opt.id })}
                  className={`fenzo-btn fenzo-btn-chip min-h-[38px] px-3 text-xs ${
                    preferences.subtitleLang === opt.id
                      ? 'is-active'
                      : 'border-transparent bg-transparent'
                  }`}
                >
                  {opt.label}
                </MagneticButton>
              ))}
            </div>
          </div>

          <div className="border-t border-[#9D9FA8]/20 dark:border-[#9D9FA8]/20 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#101114] dark:text-[#F5F5F7]">{copy.subtitleSize}</p>
            <div className="inline-flex gap-1 rounded-[6px] bg-[#111412]/8 dark:bg-[#101114] p-1 border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25 self-start sm:self-auto">
              {(
                [
                  { id: 'small', label: copy.small },
                  { id: 'medium', label: copy.medium },
                  { id: 'large', label: copy.large },
                ] as { id: SubtitleSize; label: string }[]
              ).map((sz) => (
                <MagneticButton
                  key={sz.id}
                  type="button"
                  variant="custom"
                  magneticStrength="subtle"
                  maxOffset={3}
                  aria-pressed={preferences.subtitleSize === sz.id}
                  onClick={() => onUpdatePreferences({ subtitleSize: sz.id })}
                  className={`fenzo-btn fenzo-btn-chip min-h-[38px] px-3.5 text-xs ${
                    preferences.subtitleSize === sz.id
                      ? 'is-active'
                      : 'border-transparent bg-transparent'
                  }`}
                >
                  {sz.label}
                </MagneticButton>
              ))}
            </div>
          </div>

          <div className="border-t border-[#9D9FA8]/20 dark:border-[#9D9FA8]/20 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-medium text-[#101114] dark:text-[#F5F5F7]">{copy.preferredAudio}</p>
            <div className="inline-flex gap-1 rounded-[6px] bg-[#111412]/8 dark:bg-[#101114] p-1 border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25 self-start sm:self-auto">
              {(
                [
                  { id: 'en', label: playerCopy.english },
                  { id: 'ar', label: playerCopy.arabic },
                  { id: 'orig', label: playerCopy.original },
                ] as { id: AudioLang; label: string }[]
              ).map((au) => (
                <MagneticButton
                  key={au.id}
                  type="button"
                  variant="custom"
                  magneticStrength="subtle"
                  maxOffset={3}
                  aria-pressed={preferences.audioLang === au.id}
                  onClick={() => onUpdatePreferences({ audioLang: au.id })}
                  className={`fenzo-btn fenzo-btn-chip min-h-[38px] px-3.5 text-xs ${
                    preferences.audioLang === au.id
                      ? 'is-active'
                      : 'border-transparent bg-transparent'
                  }`}
                >
                  {au.label}
                </MagneticButton>
              ))}
            </div>
          </div>
        </section>

        <section className="fenzo-surface rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="h-5 w-1 rounded-full bg-[#3E414A] dark:bg-[#70E000]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#3E414A] dark:text-[#70E000]">{copy.notificationsSection}</h2>
            </div>
            <ToggleSwitch
              checked={preferences.notifyNewReleases && preferences.notifyContinueWatching && preferences.notifyRecommendations}
              onChange={(val) =>
                onUpdatePreferences({
                  notifyNewReleases: val,
                  notifyContinueWatching: val,
                  notifyRecommendations: val,
                })
              }
              label={copy.notificationsSection}
            />
          </div>
        </section>

        <section className="fenzo-surface rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <span className="h-5 w-1 rounded-full bg-[#3E414A] dark:bg-[#70E000]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#3E414A] dark:text-[#70E000]">{copy.experienceSection}</h2>
          </div>

          {onOpenReleaseCalendar && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#101114] dark:text-[#F5F5F7]">{releaseCalendarTitle}</p>
                <p className="mt-0.5 text-xs text-[#555E58] dark:text-[#9D9FA8]">{releaseCalendarDesc}</p>
              </div>
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="medium"
                onClick={onOpenReleaseCalendar}
                className="fenzo-btn fenzo-btn-secondary min-h-[42px] px-4 py-2 text-xs self-start sm:self-auto"
              >
                <AppIcon name="media.releaseDate" size="xs" className="text-[#3E414A] dark:text-[#70E000]" />
                <span>{openCalendarLabel}</span>
              </MagneticButton>
            </div>
          )}

          <div
            className={`${
              onOpenReleaseCalendar ? 'border-t border-[#9D9FA8]/20 dark:border-[#9D9FA8]/20 pt-4 ' : ''
            }flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
          >
            <div>
              <p className="text-sm font-semibold text-[#101114] dark:text-[#F5F5F7]">{copy.replaySplash}</p>
              <p className="mt-0.5 text-xs text-[#555E58] dark:text-[#9D9FA8]">{copy.replaySplashDesc}</p>
            </div>
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="medium"
              onClick={onReplaySplash}
              className="fenzo-btn fenzo-btn-secondary min-h-[42px] px-4 py-2 text-xs self-start sm:self-auto"
            >
              <AppIcon name="ui.reset" size="xs" className="text-[#3E414A] dark:text-[#70E000]" />
              <span>{copy.replaySplash}</span>
            </MagneticButton>
          </div>

          <div className="border-t border-[#9D9FA8]/20 dark:border-[#9D9FA8]/20 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#101114] dark:text-[#F5F5F7]">{copy.clearAllHistory}</p>
              <p className="mt-0.5 text-xs text-[#555E58] dark:text-[#9D9FA8]">{copy.clearAllHistoryDesc}</p>
            </div>
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="medium"
              onClick={handleClear}
              className="fenzo-btn fenzo-btn-secondary min-h-[42px] px-4 py-2 text-xs self-start sm:self-auto"
            >
              {clearedFeedback ? (
                <>
                  <AppIcon name="ui.check" size="xs" className="text-[#3E414A] dark:text-[#70E000]" />
                  <span>{copy.clearedToast}</span>
                </>
              ) : (
                <>
                  <AppIcon name="ui.trash" size="xs" className="text-[#3E414A] dark:text-[#70E000]" />
                  <span>{copy.clearAllHistory}</span>
                </>
              )}
            </MagneticButton>
          </div>
        </section>
      </div>
    </div>
  );
};
