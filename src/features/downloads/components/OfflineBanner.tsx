import React from 'react';
import { ArrowLeft, ArrowRight, Download, WifiOff } from 'lucide-react';
import { isRtlLanguage, Language } from '../../../types/streaming';
import { DOWNLOADS_COPY } from '../utils/downloadsCopy';

interface OfflineBannerProps {
  isOffline: boolean;
  language: Language;
  downloadedCount: number;
  onOpenDownloads: () => void;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({
  isOffline,
  language,
  downloadedCount,
  onOpenDownloads,
}) => {
  if (!isOffline) return null;
  const copy = DOWNLOADS_COPY[language];
  const isRtl = isRtlLanguage(language);

  return (
    <div
      role="status"
      aria-live="polite"
      className="border-b border-[#9D9FA8]/35 bg-[#191A1F] text-[#F5F5F7] px-4 sm:px-6 lg:px-10 py-2.5"
    >
      <div className="mx-auto max-w-[1440px] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#70E000]/15 text-[#70E000] border border-[#70E000]/40">
            <WifiOff className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-semibold text-[#70E000]">
              {copy.offlineBannerTitle}
            </p>
            <p className="text-[11px] sm:text-xs text-[#F5F5F7]/80 truncate">
              {copy.offlineBannerSubtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenDownloads}
          className="fenzo-btn fenzo-btn-primary min-h-[36px] px-3.5 py-1.5 text-xs whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {copy.offlineBannerAction}
            {downloadedCount > 0 ? ` (${downloadedCount})` : ''}
          </span>
          {isRtl ? (
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
};
