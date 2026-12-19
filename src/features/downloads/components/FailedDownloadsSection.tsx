import React from 'react';
import { AppIcon } from '../../../components/icons';
import { MediaImage } from '../../../components/MediaImage';
import { Language, tText } from '../../../types/streaming';
import { DownloadRecord } from '../models/downloadModels';
import { formatDownloadDate } from '../utils/downloadFormatters';
import { DOWNLOADS_COPY } from '../utils/downloadsCopy';

interface FailedDownloadsSectionProps {
  records: DownloadRecord[];
  language: Language;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
}

export const FailedDownloadsSection: React.FC<FailedDownloadsSectionProps> = ({
  records,
  language,
  onRetry,
  onRemove,
}) => {
  const copy = DOWNLOADS_COPY[language];

  return (
    <section aria-labelledby="failed-downloads-heading" className="space-y-4">
      <h2
        id="failed-downloads-heading"
        className="text-lg sm:text-xl font-bold text-[#101114] dark:text-[#F5F5F7]"
      >
        {copy.sections.failedTitle}
        <span className="ms-2 font-mono-tabular text-sm font-semibold text-[#555E58] dark:text-[#9D9FA8]">
          ({records.length})
        </span>
      </h2>

      {records.length === 0 ? (
        <div className="fenzo-downloads-surface rounded-2xl p-6 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#111412]/8 dark:bg-[#101114] text-[#3E414A] dark:text-[#70E000] border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25">
            <AppIcon name="ui.error" size="md" />
          </div>
          <p className="mt-3 text-sm font-semibold text-[#101114] dark:text-[#F5F5F7]">
            {copy.sections.failedEmptyTitle}
          </p>
          <p className="mt-1 text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8]">
            {copy.sections.failedEmptyDesc}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((rec) => (
            <article
              key={rec.id}
              className="fenzo-downloads-surface rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-4 border-[#9D9FA8]/35"
            >
              <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-xl bg-[#F4F6F5] dark:bg-[#101114]">
                <MediaImage
                  src={rec.posterUrl}
                  alt={tText(rec.title, language)}
                  className="h-full w-full opacity-80"
                />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-[#101114] dark:text-[#F5F5F7] truncate">
                  {tText(rec.title, language)}
                  {rec.episodeNumber
                    ? ` · S${rec.seasonNumber ?? 1} E${rec.episodeNumber}`
                    : ''}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#3E414A] dark:text-[#70E000]">
                  {rec.errorMessage || copy.states.failed}
                </p>
                <p className="mt-1 text-[11px] font-mono-tabular text-[#555E58] dark:text-[#9D9FA8]">
                  {tText(rec.qualityLabel, language)} · {formatDownloadDate(rec.updatedAt, language)}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onRetry(rec.id)}
                  className="fenzo-btn fenzo-btn-primary min-h-[38px] px-4 py-1.5 text-xs whitespace-nowrap shrink-0"
                >
                  <AppIcon name="ui.reset" size={14} />
                  <span>{copy.actions.retry}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(rec.id)}
                  aria-label={copy.actions.remove}
                  className="fenzo-btn fenzo-btn-destructive min-h-[38px] px-3 py-1.5 text-xs whitespace-nowrap shrink-0"
                >
                  <AppIcon name="ui.trash" size={14} />
                  <span>{copy.actions.remove}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
