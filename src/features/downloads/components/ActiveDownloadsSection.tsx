import React from 'react';
import { AppIcon } from '../../../components/icons';
import { MediaImage } from '../../../components/MediaImage';
import { Language, tText } from '../../../types/streaming';
import {
  ActiveTransferMetrics,
  DownloadRecord,
} from '../models/downloadModels';
import {
  formatBytes,
  formatEtaDuration,
  formatTransferSpeed,
} from '../utils/downloadFormatters';
import { DOWNLOADS_COPY } from '../utils/downloadsCopy';

interface ActiveDownloadsSectionProps {
  records: DownloadRecord[];
  metricsMap: Record<string, ActiveTransferMetrics>;
  language: Language;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
  onCancel: (id: string) => void;
}

export const ActiveDownloadsSection: React.FC<ActiveDownloadsSectionProps> = ({
  records,
  metricsMap,
  language,
  onPause,
  onResume,
  onCancel,
}) => {
  const copy = DOWNLOADS_COPY[language];

  return (
    <section aria-labelledby="active-downloads-heading" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2
          id="active-downloads-heading"
          className="text-lg sm:text-xl font-bold text-[#101114] dark:text-[#F5F5F7]"
        >
          {copy.sections.activeTitle}
          <span className="ms-2 font-mono-tabular text-sm font-semibold text-[#3E414A] dark:text-[#70E000]">
            ({records.length})
          </span>
        </h2>
      </div>

      {records.length === 0 ? (
        <div className="fenzo-downloads-surface rounded-2xl p-6 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#111412]/8 dark:bg-[#101114] text-[#3E414A] dark:text-[#70E000] border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25">
            <AppIcon name="ui.download" size="md" stateMotion="download" />
          </div>
          <p className="mt-3 text-sm font-semibold text-[#101114] dark:text-[#F5F5F7]">
            {copy.sections.activeEmptyTitle}
          </p>
          <p className="mt-1 text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8]">
            {copy.sections.activeEmptyDesc}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((rec) => {
            const metrics = metricsMap[rec.id];
            const speedLabel =
              rec.status === 'downloading'
                ? formatTransferSpeed(metrics?.bytesPerSecond, language)
                : null;
            const etaLabel =
              rec.status === 'downloading'
                ? formatEtaDuration(metrics?.etaSeconds, language)
                : null;
            const loadedBytes = metrics?.loadedBytes ?? rec.downloadedBytes;
            const totalBytes = metrics?.totalBytes ?? rec.totalBytes;
            const pct =
              totalBytes && totalBytes > 0
                ? Math.min(99, Math.round((loadedBytes / totalBytes) * 100))
                : rec.progressPercent;

            return (
              <article
                key={rec.id}
                className="fenzo-downloads-surface rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="relative h-20 w-32 sm:w-36 shrink-0 overflow-hidden rounded-xl bg-[#F4F6F5] dark:bg-[#101114]">
                  <MediaImage
                    src={rec.posterUrl}
                    alt={tText(rec.title, language)}
                    className="h-full w-full"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-[#101114] dark:text-[#F5F5F7] truncate">
                        {tText(rec.title, language)}
                        {rec.episodeNumber
                          ? ` · S${rec.seasonNumber ?? 1} E${rec.episodeNumber}`
                          : ''}
                      </h3>
                      {rec.episodeTitle && (
                        <p className="text-xs text-[#555E58] dark:text-[#9D9FA8] truncate">
                          {tText(rec.episodeTitle, language)}
                        </p>
                      )}
                    </div>

                    <span className="font-mono-tabular text-sm font-bold text-[#3E414A] dark:text-[#70E000]">
                      {pct}%
                    </span>
                  </div>

                  {/* Progress Track */}
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#111412]/15 dark:bg-[#101114]">
                    <div
                      className="h-full rounded-full fenzo-downloads-progress-bar transition-[width] duration-200"
                      style={{ width: `${Math.max(3, pct)}%` }}
                    />
                  </div>

                  {/* Grounded Metrics Row */}
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#555E58] dark:text-[#9D9FA8]">
                    <span className="font-semibold text-[#101114] dark:text-[#F5F5F7]">
                      {rec.status === 'queued'
                        ? copy.states.queued
                        : rec.status === 'paused'
                        ? copy.states.paused
                        : copy.states.downloading}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {tText(rec.qualityLabel, language)} ({rec.resolution})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {formatBytes(loadedBytes, language)}
                      {totalBytes ? ` / ${formatBytes(totalBytes, language)}` : ''}
                    </span>
                    {speedLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular text-[#3E414A] dark:text-[#70E000]">
                          {speedLabel}
                        </span>
                      </>
                    )}
                    {etaLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{etaLabel}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-2 shrink-0">
                  {rec.status === 'paused' ? (
                    <button
                      type="button"
                      onClick={() => onResume(rec.id)}
                      className="fenzo-btn fenzo-btn-primary min-h-[38px] px-3.5 py-1.5 text-xs whitespace-nowrap shrink-0"
                    >
                      <AppIcon name="media.play" size="xs" filled stateMotion="play" />
                      <span>{copy.actions.resume}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onPause(rec.id)}
                      className="fenzo-btn fenzo-btn-secondary min-h-[38px] px-3.5 py-1.5 text-xs whitespace-nowrap shrink-0"
                    >
                      <AppIcon name="media.pause" size="xs" stateMotion={rec.status === 'downloading' ? 'download' : undefined} />
                      <span>{copy.actions.pause}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onCancel(rec.id)}
                    aria-label={copy.actions.cancel}
                    className="fenzo-btn fenzo-btn-destructive min-h-[38px] px-3 py-1.5 text-xs whitespace-nowrap shrink-0"
                  >
                    <AppIcon name="ui.close" size="xs" />
                    <span>{copy.actions.cancel}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
