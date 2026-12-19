import React, { useEffect, useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import {
  RegisteredOfflineDevice,
  StorageSummary,
} from '../models/downloadModels';
import { formatBytes, formatDownloadDate } from '../utils/downloadFormatters';
import { DOWNLOADS_COPY } from '../utils/downloadsCopy';

interface StorageManagerSectionProps {
  summary: StorageSummary;
  devices: RegisteredOfflineDevice[];
  currentDeviceId: string;
  language: Language;
  onRevokeDevice: (deviceId: string) => void;
  onDeleteAll: () => Promise<void> | void;
}

export const StorageManagerSection: React.FC<StorageManagerSectionProps> = ({
  summary,
  devices,
  currentDeviceId,
  language,
  onRevokeDevice,
  onDeleteAll,
}) => {
  const copy = DOWNLOADS_COPY[language];
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!confirmOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmOpen]);

  const moviePct =
    summary.fenzoUsedBytes > 0
      ? Math.round((summary.fenzoMoviesBytes / summary.fenzoUsedBytes) * 100)
      : 0;
  const seriesPct = summary.fenzoUsedBytes > 0 ? Math.max(0, 100 - moviePct) : 0;

  return (
    <section aria-labelledby="storage-manager-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="storage-manager-heading"
            className="text-lg sm:text-xl font-bold text-[#101114] dark:text-[#F5F5F7]"
          >
            {copy.sections.storageTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8]">
            {copy.sections.storageSubtitle}
          </p>
        </div>

        {summary.itemCount > 0 && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="fenzo-btn fenzo-btn-destructive min-h-[40px] px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0"
          >
            <AppIcon name="ui.trash" size="xs" />
            <span>{copy.actions.deleteAll}</span>
          </button>
        )}
      </div>

      {/* Single-elevation Metric Grid */}
      <div className="fenzo-downloads-surface rounded-2xl p-5 space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1">
            <p className="text-xs text-[#555E58] dark:text-[#9D9FA8]">{copy.storage.fenzoUsed}</p>
            <p className="font-mono-tabular text-xl font-bold text-[#3E414A] dark:text-[#70E000]">
              {formatBytes(summary.fenzoUsedBytes, language)}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-[#555E58] dark:text-[#9D9FA8]">{copy.storage.deviceFree}</p>
            <p className="font-mono-tabular text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
              {summary.estimate.estimateSupported &&
              summary.estimate.browserAvailableBytes !== null
                ? formatBytes(summary.estimate.browserAvailableBytes, language)
                : '—'}
            </p>
            {!summary.estimate.estimateSupported && (
              <p className="text-[11px] text-[#555E58] dark:text-[#9D9FA8]">
                {copy.storage.estimateUnavailable}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-xs text-[#555E58] dark:text-[#9D9FA8]">{copy.storage.deviceQuota}</p>
            <p className="font-mono-tabular text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
              {summary.estimate.estimateSupported &&
              summary.estimate.browserQuotaBytes !== null
                ? formatBytes(summary.estimate.browserQuotaBytes, language)
                : '—'}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-[#555E58] dark:text-[#9D9FA8]">{copy.storage.totalFiles}</p>
            <p className="font-mono-tabular text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
              {summary.itemCount}
            </p>
          </div>
        </div>

        {/* Movies vs Series Storage Breakdown Bar */}
        <div className="pt-4 border-t border-[#9D9FA8]/20 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-2 text-[#101114] dark:text-[#F5F5F7] font-medium">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#3E414A]" />
              <span>
                {copy.storage.moviesBreakdown}:{' '}
                <strong className="font-mono-tabular">
                  {formatBytes(summary.fenzoMoviesBytes, language)}
                </strong>{' '}
                ({summary.movieCount})
              </span>
            </span>

            <span className="inline-flex items-center gap-2 text-[#101114] dark:text-[#F5F5F7] font-medium">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#70E000]" />
              <span>
                {copy.storage.seriesBreakdown}:{' '}
                <strong className="font-mono-tabular">
                  {formatBytes(summary.fenzoSeriesBytes, language)}
                </strong>{' '}
                ({summary.seriesCount})
              </span>
            </span>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#111412]/15 dark:bg-[#101114] flex">
            {summary.fenzoUsedBytes > 0 && (
              <>
                <div
                  className="h-full bg-[#3E414A] transition-all"
                  style={{ width: `${moviePct}%` }}
                />
                <div
                  className="h-full bg-[#70E000] transition-all"
                  style={{ width: `${seriesPct}%` }}
                />
              </>
            )}
          </div>
        </div>

        {/* Registered Offline Devices */}
        {devices.length > 0 && (
          <div className="pt-4 border-t border-[#9D9FA8]/20 space-y-3">
            <div>
              <h3 className="text-sm font-bold text-[#101114] dark:text-[#F5F5F7]">
                {copy.storage.devicesTitle}
              </h3>
              <p className="text-xs text-[#555E58] dark:text-[#9D9FA8]">
                {copy.storage.devicesSubtitle}
              </p>
            </div>

            <div className="divide-y divide-[#9D9FA8]/20 rounded-xl border border-[#9D9FA8]/25 bg-[#111412]/5 dark:bg-[#101114]/75">
              {devices.map((dev) => {
                const isCurrent = dev.deviceId === currentDeviceId;
                return (
                  <div
                    key={dev.deviceId}
                    className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {dev.platform.toLowerCase().includes('mobile') ? (
                        <AppIcon name="sub.mobile" size="xs" className="text-[#3E414A] dark:text-[#70E000] shrink-0" />
                      ) : (
                        <AppIcon name="sub.laptop" size="xs" className="text-[#3E414A] dark:text-[#70E000] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-[#101114] dark:text-[#F5F5F7] truncate">
                          {dev.label}
                          {isCurrent && (
                            <span className="ms-2 text-[#3E414A] dark:text-[#70E000]">
                              · {copy.storage.currentDevice}
                            </span>
                          )}
                        </p>
                        <p className="font-mono-tabular text-[11px] text-[#555E58] dark:text-[#9D9FA8]">
                          {formatDownloadDate(dev.lastActiveAt, language)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRevokeDevice(dev.deviceId)}
                      className="fenzo-btn fenzo-btn-destructive min-h-[30px] px-2.5 text-xs font-semibold"
                    >
                      {copy.storage.removeDevice}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Confirm Delete All Modal */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmOpen(false)}
          className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[#F5F5F7] dark:bg-[#191A1F] border border-[#9D9FA8]/30 dark:border-[#9D9FA8]/30 p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3E414A]/15 text-[#3E414A] dark:text-[#70E000]">
                <AppIcon name="ui.warning" size="md" />
              </span>
              <div>
                <h3 className="text-base font-bold text-[#101114] dark:text-[#F5F5F7]">
                  {copy.storage.deleteAllModalTitle}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#191A1F]/85 dark:text-[#9D9FA8] leading-relaxed">
                  {copy.storage.deleteAllModalBody}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="fenzo-btn fenzo-btn-secondary min-h-[40px] px-4 py-2 text-xs font-semibold"
              >
                {copy.actions.cancelAction}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  void onDeleteAll();
                }}
                className="fenzo-btn fenzo-btn-destructive min-h-[40px] px-4 py-2 text-xs font-bold"
              >
                <AppIcon name="ui.drive" size={14} />
                <span>{copy.actions.confirmDeleteAll}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
