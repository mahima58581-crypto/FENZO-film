import React, { useState } from 'react';
import { Language } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { MovieReviewRecord, ReviewReportReason } from '../models/ratingReviewModel';
import { RATINGS_REVIEWS_COPY } from '../utils/ratingsReviewsCopy';

interface ReviewCardProps {
  review: MovieReviewRecord;
  language: Language;
  currentUserId: string;
  onEdit: (review: MovieReviewRecord) => void;
  onDelete: (reviewId: string) => Promise<boolean>;
  onToggleHelpful: (reviewId: string) => Promise<void>;
  onReport: (reviewId: string, reason: ReviewReportReason) => Promise<boolean>;
}

const REPORT_REASONS: ReviewReportReason[] = [
  'spoilers',
  'harassment',
  'spam',
  'inappropriate',
  'misleading',
];

function formatDate(timestamp: number, language: Language): string {
  const locale = language === 'ar' ? 'ar-EG' : language === 'fa' ? 'fa-IR' : 'en-US';
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleDateString();
  }
}

export const ReviewCard: React.FC<ReviewCardProps> = ({
  review,
  language,
  currentUserId,
  onEdit,
  onDelete,
  onToggleHelpful,
  onReport,
}) => {
  const copy = RATINGS_REVIEWS_COPY[language];
  const isOwner = review.userId === currentUserId;
  const hasVotedHelpful = review.helpfulVoterIds.includes(currentUserId);
  const hasReported = review.reportedByUserIds.includes(currentUserId);

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [reportingOpen, setReportingOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState<ReviewReportReason>('spoilers');
  const [spoilerRevealed, setSpoilerRevealed] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleConfirmDelete = async () => {
    setBusy(true);
    await onDelete(review.id);
    setBusy(false);
    setConfirmingDelete(false);
  };

  const handleSubmitReport = async () => {
    setBusy(true);
    const ok = await onReport(review.id, selectedReason);
    setBusy(false);
    if (ok) setReportingOpen(false);
  };

  return (
    <article className="fenzo-surface rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#191A1F]/75 dark:text-[#9D9FA8]">
            <span className="font-semibold text-[#101114] dark:text-[#F5F5F7]">
              {review.authorName}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{formatDate(review.createdAt, language)}</span>
            {review.updatedAt && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {copy.editedLabel} {formatDate(review.updatedAt, language)}
                </span>
              </>
            )}

            {/* Spoiler / No Spoilers Badge */}
            {review.containsSpoilers ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#70E000] text-[#101114] text-[10px] font-bold">
                {copy.spoilerBadge}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#3E414A]/15 text-[#3E414A] dark:text-[#F5F5F7] ring-1 ring-[#9D9FA8]/40 text-[10px] font-bold">
                {copy.noSpoilersBadge}
              </span>
            )}
          </div>

          <h4 className="text-base font-semibold text-[#101114] dark:text-[#F5F5F7] break-words">
            {review.title}
          </h4>
        </div>

        <div className="inline-flex items-center gap-1.5 font-mono-tabular text-sm font-bold text-[#101114] dark:text-[#70E000] shrink-0">
          <AppIcon name="media.rating" size="xs" filled className="text-[#2D6200] dark:text-[#70E000]" />
          <span>
            {review.rating}
            {copy.outOfTen}
          </span>
        </div>
      </div>

      {/* Spoiler Protection Box */}
      {review.containsSpoilers && !spoilerRevealed ? (
        <div className="rounded-2xl bg-[#111412]/8 dark:bg-[#101114]/85 p-5 text-center ring-1 ring-[#70E000]/45 space-y-3">
          <div className="flex items-center justify-center gap-2 text-[#101114] dark:text-[#70E000] font-semibold text-xs sm:text-sm">
            <AppIcon name="ui.warning" size="xs" className="shrink-0" />
            <span>{copy.spoilerWarningTitle}</span>
          </div>
          <button
            type="button"
            onClick={() => setSpoilerRevealed(true)}
            className="fenzo-btn fenzo-btn-primary min-h-[38px] px-4 py-2 text-xs"
          >
            <AppIcon name="ui.eye" size="xs" />
            <span>{copy.revealSpoiler}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-sm text-[#191A1F]/85 dark:text-[#F5F5F7]/85 leading-relaxed whitespace-pre-line break-words">
            {review.text}
          </p>
          {review.containsSpoilers && (
            <button
              type="button"
              onClick={() => setSpoilerRevealed(false)}
              className="fenzo-btn fenzo-btn-ghost min-h-[28px] px-2 text-[11px]"
            >
              <AppIcon name="ui.eyeOff" size={12} />
              <span>{copy.hideSpoiler}</span>
            </button>
          )}
        </div>
      )}

      {/* Footer Actions & Reports */}
      <div className="pt-2 border-t border-[#9D9FA8]/22 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={hasVotedHelpful}
            disabled={busy}
            onClick={() => void onToggleHelpful(review.id)}
            className={`fenzo-btn fenzo-btn-chip min-h-[36px] px-3 py-1.5 text-xs ${
              hasVotedHelpful ? 'is-active' : ''
            }`}
          >
            <AppIcon name="media.thumbsUp" size={14} />
            <span>{hasVotedHelpful ? copy.helpfulActive : copy.helpful}</span>
            <span className="font-mono-tabular">({review.helpfulCount})</span>
          </button>

          {!isOwner && (
            <button
              type="button"
              disabled={busy || hasReported}
              onClick={() => setReportingOpen((prev) => !prev)}
              className="fenzo-btn fenzo-btn-secondary min-h-[36px] px-3 py-1.5 text-xs"
            >
              <AppIcon name="ui.flag" size={14} />
              <span>{hasReported ? copy.reported : copy.report}</span>
            </button>
          )}
        </div>

        {isOwner && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => onEdit(review)}
              className="fenzo-btn fenzo-btn-secondary min-h-[36px] px-3 py-1.5 text-xs"
            >
              <AppIcon name="profile.edit" size={14} />
              <span>{copy.edit}</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmingDelete(true)}
              className="fenzo-btn fenzo-btn-destructive min-h-[36px] px-3 py-1.5 text-xs"
            >
              <AppIcon name="ui.trash" size={14} />
              <span>{copy.delete}</span>
            </button>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal / Prompt */}
      {confirmingDelete && (
        <div className="rounded-2xl bg-white dark:bg-[#191A1F] p-4 ring-1 ring-[#70E000]/50 space-y-3">
          <p className="text-xs font-semibold text-[#141815] dark:text-[#F5F5F7]">
            {copy.confirmDeletePrompt}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleConfirmDelete()}
              className="fenzo-btn fenzo-btn-destructive min-h-[36px] px-4 text-xs"
            >
              {copy.confirmDeleteYes}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmingDelete(false)}
              className="fenzo-btn fenzo-btn-secondary min-h-[36px] px-4 text-xs"
            >
              {copy.reportCancel}
            </button>
          </div>
        </div>
      )}

      {/* Report Modal / Prompt */}
      {reportingOpen && (
        <div className="rounded-2xl bg-[#F5F5F7] dark:bg-[#101114] p-4 ring-1 ring-[#9D9FA8]/25 space-y-3">
          <p className="text-xs font-semibold text-[#101114] dark:text-[#F5F5F7]">
            {copy.reportPrompt}
          </p>
          <div className="space-y-1.5">
            {REPORT_REASONS.map((reason) => (
              <label key={reason} className="flex items-center gap-2 text-xs text-[#191A1F]/85 dark:text-[#9D9FA8] cursor-pointer">
                <input
                  type="radio"
                  name={`report-reason-${review.id}`}
                  checked={selectedReason === reason}
                  onChange={() => setSelectedReason(reason)}
                  className="accent-[#3E414A]"
                />
                <span>{copy.reportReasons[reason]}</span>
              </label>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSubmitReport()}
              className="fenzo-btn fenzo-btn-primary min-h-[36px] px-4 text-xs"
            >
              {copy.reportSubmit}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setReportingOpen(false)}
              className="fenzo-btn fenzo-btn-secondary min-h-[36px] px-4 text-xs"
            >
              {copy.reportCancel}
            </button>
          </div>
        </div>
      )}
    </article>
  );
};
