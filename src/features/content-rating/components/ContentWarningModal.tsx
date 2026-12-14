import React, { useState } from 'react';
import { AlertTriangle, Play, X } from 'lucide-react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { RatingSystemId } from '../models/contentRatingModel';
import { WARNING_CATEGORY_LABELS, WARNING_SEVERITY_LABELS } from '../data/ratingSystems';
import { useContentRating } from '../hooks/useContentRating';
import { AgeRatingBadge } from './AgeRatingBadge';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface ContentWarningModalProps {
  media: MediaItem | null;
  language: Language;
  ratingSystem: RatingSystemId;
  onConfirm: (dontAskAgainForTitle: boolean) => void;
  onCancel: () => void;
}

const COPY: Record<
  Language,
  {
    kicker: string;
    heading: string;
    subtitle: string;
    dontAskAgain: string;
    continuePlayback: string;
    cancel: string;
  }
> = {
  en: {
    kicker: 'Viewer Discretion Advised',
    heading: 'Content & Age Advisory',
    subtitle: 'Before playback begins, please review the verified content advisory for this title.',
    dontAskAgain: "Don't show this advisory again for this title",
    continuePlayback: 'Continue Playback',
    cancel: 'Go Back',
  },
  ar: {
    kicker: 'تنبيه قبل المشاهدة',
    heading: 'معلومات التصنيف والمحتوى',
    subtitle: 'يرجى مراجعة تنبيهات المحتوى الموثقة قبل بدء التشغيل.',
    dontAskAgain: 'عدم إظهار هذا التنبيه مجدداً لهذا العمل',
    continuePlayback: 'متابعة التشغيل',
    cancel: 'رجوع',
  },
  fa: {
    kicker: 'هشدار پیش از پخش',
    heading: 'اطلاعات رده‌بندی سنی و محتوا',
    subtitle: 'پیش از شروع پخش، لطفاً موارد محتوایی ثبت‌شده برای این عنوان را بررسی کنید.',
    dontAskAgain: 'این هشدار را دوباره برای این عنوان نمایش نده',
    continuePlayback: 'ادامه و پخش',
    cancel: 'بازگشت',
  },
};

export const ContentWarningModal: React.FC<ContentWarningModalProps> = ({
  media,
  language,
  ratingSystem,
  onConfirm,
  onCancel,
}) => {
  const [dontAskAgain, setDontAskAgain] = useState(true);
  const { ageRating, warnings } = useContentRating(media, ratingSystem);

  if (!media) return null;

  const copy = COPY[language];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fenzo-content-warning-title"
      className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="fenzo-modal-panel relative w-full max-w-lg rounded-3xl p-6 sm:p-7"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/65 to-transparent"
        />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#70E000]/15 text-[#101114] dark:text-[#70E000] ring-1 ring-[#70E000]/50">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#3E414A] dark:text-[#70E000]">
                {copy.kicker}
              </p>
              <h2
                id="fenzo-content-warning-title"
                className="text-lg sm:text-xl font-bold text-[#101114] dark:text-[#F5F5F7]"
              >
                {copy.heading}
              </h2>
            </div>
          </div>

          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="subtle"
            onClick={onCancel}
            aria-label={copy.cancel}
            className="fenzo-btn fenzo-btn-icon h-9 w-9 shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </MagneticButton>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5 rounded-2xl bg-[#191A1F]/8 dark:bg-[#101114]/80 px-4 py-3 border border-[#9D9FA8]/22">
          <span className="text-sm font-bold text-[#101114] dark:text-[#F5F5F7]">
            {tText(media.title, language)}
          </span>
          {ageRating && (
            <AgeRatingBadge
              rawRating={media.rating}
              systemId={ratingSystem}
              language={language}
              variant="modal"
            />
          )}
        </div>

        <p className="mt-3 text-xs sm:text-sm text-[#191A1F]/80 dark:text-[#9D9FA8] leading-relaxed">
          {copy.subtitle}
        </p>

        {warnings.length > 0 && (
          <ul className="mt-4 space-y-2 max-h-56 overflow-y-auto no-scrollbar">
            {warnings.map((w) => (
              <li
                key={w.category}
                className="rounded-xl bg-[#F5F5F7] dark:bg-[#101114]/85 p-3 border border-[#9D9FA8]/22"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#101114] dark:text-[#F5F5F7]">
                    {tText(WARNING_CATEGORY_LABELS[w.category], language)}
                  </span>
                  <span className="text-[11px] font-bold text-[#3E414A] dark:text-[#70E000]">
                    {tText(WARNING_SEVERITY_LABELS[w.severity], language)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#191A1F]/75 dark:text-[#9D9FA8]">
                  {tText(w.reason, language)}
                </p>
              </li>
            ))}
          </ul>
        )}

        <label className="mt-4 flex items-center gap-2.5 text-xs text-[#191A1F]/80 dark:text-[#9D9FA8] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={dontAskAgain}
            onChange={(e) => setDontAskAgain(e.target.checked)}
            className="h-4 w-4 rounded border-[#9D9FA8]/40 accent-[#3E414A] cursor-pointer"
          />
          <span>{copy.dontAskAgain}</span>
        </label>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="medium"
            onClick={onCancel}
            className="fenzo-btn fenzo-btn-secondary min-h-[42px] px-4 py-2 text-xs sm:text-sm"
          >
            {copy.cancel}
          </MagneticButton>
          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="strong"
            onClick={() => onConfirm(dontAskAgain)}
            className="fenzo-btn fenzo-btn-primary min-h-[42px] px-5 py-2 text-xs sm:text-sm"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>{copy.continuePlayback}</span>
          </MagneticButton>
        </div>
      </div>
    </div>
  );
};
