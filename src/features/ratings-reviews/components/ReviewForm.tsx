import React, { useEffect, useState } from 'react';
import { Language, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { MovieReviewRecord, ReviewFormInput } from '../models/ratingReviewModel';
import {
  RATING_SCORES,
  REVIEW_TEXT_MAX,
  REVIEW_TITLE_MAX,
  validateReviewInput,
} from '../utils/ratingReviewValidation';
import { RATINGS_REVIEWS_COPY } from '../utils/ratingsReviewsCopy';

interface ReviewFormProps {
  language: Language;
  authorName: string;
  initialRating?: number | null;
  editingReview?: MovieReviewRecord | null;
  submitting?: boolean;
  onSubmit: (input: ReviewFormInput) => Promise<boolean>;
  onCancelEdit?: () => void;
}

export const ReviewForm: React.FC<ReviewFormProps> = ({
  language,
  authorName,
  initialRating = null,
  editingReview = null,
  submitting = false,
  onSubmit,
  onCancelEdit,
}) => {
  const copy = RATINGS_REVIEWS_COPY[language];
  const [rating, setRating] = useState<number>(editingReview?.rating ?? initialRating ?? 0);
  const [title, setTitle] = useState<string>(editingReview?.title ?? '');
  const [text, setText] = useState<string>(editingReview?.text ?? '');
  const [containsSpoilers, setContainsSpoilers] = useState<boolean>(
    editingReview?.containsSpoilers ?? false
  );
  const [spoilerTouched, setSpoilerTouched] = useState<boolean>(false);
  const [fieldErrors, setFieldErrors] = useState<{
    rating?: string;
    title?: string;
    text?: string;
    spoilers?: string;
  }>({});

  useEffect(() => {
    if (editingReview) {
      setRating(editingReview.rating);
      setTitle(editingReview.title);
      setText(editingReview.text);
      setContainsSpoilers(editingReview.containsSpoilers);
      setSpoilerTouched(true);
      setFieldErrors({});
    } else if (initialRating && rating === 0) {
      setRating(initialRating);
    }
  }, [editingReview, initialRating, rating]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSpoilerTouched(true);
    const result = validateReviewInput({
      title,
      text,
      rating,
      containsSpoilers,
    });

    if (!result.valid) {
      setFieldErrors({
        rating: result.errors.rating ? tText(result.errors.rating, language) : undefined,
        title: result.errors.title ? tText(result.errors.title, language) : undefined,
        text: result.errors.text ? tText(result.errors.text, language) : undefined,
        spoilers: result.errors.spoilers ? tText(result.errors.spoilers, language) : undefined,
      });
      return;
    }

    setFieldErrors({});
    const ok = await onSubmit({
      title: result.sanitized!.title,
      text: result.sanitized!.text,
      rating: result.sanitized!.rating,
      containsSpoilers: result.sanitized!.containsSpoilers,
    });

    if (ok && !editingReview) {
      setTitle('');
      setText('');
      setContainsSpoilers(false);
      setSpoilerTouched(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="fenzo-surface rounded-3xl p-6 sm:p-8 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#9D9FA8]/22 pb-4">
        <h3 className="text-lg font-bold text-[#101114] dark:text-[#F5F5F7]">
          {editingReview ? copy.editReviewTitle : copy.writeReviewTitle}
        </h3>
        <span className="text-xs text-[#191A1F]/75 dark:text-[#9D9FA8]">
          {copy.authorLabel}:{' '}
          <strong className="font-semibold text-[#101114] dark:text-[#F5F5F7]">
            {authorName}
          </strong>
        </span>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#191A1F]/75 dark:text-[#9D9FA8] mb-2">
          {copy.ratingFieldLabel}
        </label>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
          {RATING_SCORES.map((score) => {
            const active = rating === score;
            return (
              <button
                key={score}
                type="button"
                aria-pressed={active}
                disabled={submitting}
                onClick={() => {
                  setRating(score);
                  setFieldErrors((prev) => ({ ...prev, rating: undefined }));
                }}
                className={`fenzo-btn fenzo-btn-chip min-h-[40px] gap-1 text-xs font-bold font-mono-tabular ${
                  active ? 'is-active' : ''
                }`}
              >
                <AppIcon name="media.rating" size={12} filled={active} className={active ? 'text-[#2D6200] dark:text-[#70E000]' : ''} />
                <span>{score}</span>
              </button>
            );
          })}
        </div>
        {fieldErrors.rating && (
          <p className="mt-1.5 text-xs text-[#3E414A] dark:text-[#70E000]">{fieldErrors.rating}</p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label
            htmlFor="fenzo-review-title"
            className="text-xs font-medium text-[#191A1F]/75 dark:text-[#9D9FA8]"
          >
            {copy.titleFieldLabel}
          </label>
          <span className="text-[11px] font-mono-tabular text-[#191A1F]/75 dark:text-[#9D9FA8]">
            {title.length}/{REVIEW_TITLE_MAX}
          </span>
        </div>
        <input
          id="fenzo-review-title"
          type="text"
          value={title}
          maxLength={REVIEW_TITLE_MAX}
          disabled={submitting}
          placeholder={copy.titlePlaceholder}
          onChange={(e) => {
            setTitle(e.target.value);
            if (fieldErrors.title) setFieldErrors((prev) => ({ ...prev, title: undefined }));
          }}
          className="fenzo-input h-12 w-full rounded-xl px-4 text-sm"
        />
        {fieldErrors.title && (
          <p className="mt-1.5 text-xs text-[#3E414A] dark:text-[#70E000]">{fieldErrors.title}</p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label
            htmlFor="fenzo-review-text"
            className="text-xs font-medium text-[#191A1F]/75 dark:text-[#9D9FA8]"
          >
            {copy.textFieldLabel}
          </label>
          <span className="text-[11px] font-mono-tabular text-[#191A1F]/75 dark:text-[#9D9FA8]">
            {text.length}/{REVIEW_TEXT_MAX}
          </span>
        </div>
        <textarea
          id="fenzo-review-text"
          rows={5}
          value={text}
          maxLength={REVIEW_TEXT_MAX}
          disabled={submitting}
          placeholder={copy.textPlaceholder}
          onChange={(e) => {
            setText(e.target.value);
            if (fieldErrors.text) setFieldErrors((prev) => ({ ...prev, text: undefined }));
          }}
          className="fenzo-input w-full rounded-xl p-4 text-sm"
        />
        {fieldErrors.text && (
          <p className="mt-1.5 text-xs text-[#3E414A] dark:text-[#70E000]">{fieldErrors.text}</p>
        )}
      </div>

      {/* Explicit Spoiler Declaration */}
      <div className="rounded-2xl bg-[#111412]/6 dark:bg-[#101114]/70 p-4 ring-1 ring-[#9D9FA8]/22 space-y-3">
        <p className="text-xs font-semibold text-[#101114] dark:text-[#F5F5F7]">
          {copy.spoilerQuestion} <span className="text-[#2D6200] dark:text-[#70E000]">*</span>
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label
            className={`flex items-center gap-3 p-3 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
              !containsSpoilers
                ? 'bg-[#141815] text-white dark:bg-[#3E414A] dark:text-[#F5F5F7] border-[#9D9FA8] font-semibold shadow-sm'
                : 'bg-[#F5F5F7] dark:bg-[#191A1F] text-[#191A1F]/80 dark:text-[#9D9FA8] border-[#9D9FA8]/25'
            }`}
          >
            <input
              type="radio"
              name="contains-spoilers"
              checked={!containsSpoilers}
              onChange={() => {
                setContainsSpoilers(false);
                setSpoilerTouched(true);
                setFieldErrors((prev) => ({ ...prev, spoilers: undefined }));
              }}
              className="sr-only"
            />
            <span>{copy.spoilerNo}</span>
          </label>

          <label
            className={`flex items-center gap-3 p-3 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
              containsSpoilers
                ? 'bg-[#141815] text-white dark:bg-[#3E414A] dark:text-[#F5F5F7] border-[#9D9FA8] font-semibold shadow-sm'
                : 'bg-[#F5F5F7] dark:bg-[#191A1F] text-[#191A1F]/80 dark:text-[#9D9FA8] border-[#9D9FA8]/25'
            }`}
          >
            <input
              type="radio"
              name="contains-spoilers"
              checked={containsSpoilers}
              onChange={() => {
                setContainsSpoilers(true);
                setSpoilerTouched(true);
                setFieldErrors((prev) => ({ ...prev, spoilers: undefined }));
              }}
              className="sr-only"
            />
            <span>{copy.spoilerYes}</span>
          </label>
        </div>

        {fieldErrors.spoilers && (
          <p className="text-xs text-[#3E414A] dark:text-[#70E000] flex items-center gap-1.5">
            <AppIcon name="ui.error" size={14} className="shrink-0" />
            <span>{fieldErrors.spoilers}</span>
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        {editingReview && onCancelEdit && (
          <button
            type="button"
            disabled={submitting}
            onClick={onCancelEdit}
            className="fenzo-btn fenzo-btn-secondary min-h-[44px] px-5 text-xs"
          >
            {copy.cancelEdit}
          </button>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="fenzo-btn fenzo-btn-primary min-h-[44px] px-6 text-xs"
        >
          {editingReview ? copy.saveChanges : copy.publishReview}
        </button>
      </div>
    </form>
  );
};
