import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Lock,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { Language, MediaItem, UserAccount } from '../../../types/streaming';
import { MagneticButton } from '../../../components/ui/MagneticButton';
import {
  DownloadPermissionEvaluation,
  DownloadRecord,
} from '../models/downloadModels';
import { downloadService } from '../services/downloadService';
import { isOfflineLicenseExpired } from '../utils/downloadFormatters';
import { DOWNLOADS_COPY } from '../utils/downloadsCopy';

interface DownloadActionButtonProps {
  media: MediaItem;
  language: Language;
  account: UserAccount;
  existingRecord?: DownloadRecord;
  onRequestDownloadModal: () => void;
  onPlayOffline: (record: DownloadRecord) => void;
  onPauseDownload: (id: string) => void;
  onResumeDownload: (id: string) => void;
  onRetryDownload: (id: string) => void;
  onOpenDownloadsPage: () => void;
}

export const DownloadActionButton: React.FC<DownloadActionButtonProps> = ({
  media,
  language,
  account,
  existingRecord,
  onRequestDownloadModal,
  onPlayOffline,
  onPauseDownload,
  onResumeDownload,
  onRetryDownload,
  onOpenDownloadsPage,
}) => {
  const copy = DOWNLOADS_COPY[language];
  const [evaluation, setEvaluation] = useState<DownloadPermissionEvaluation | null>(null);

  useEffect(() => {
    let active = true;
    downloadService
      .inspectDownloadAvailability({
        media,
        account,
        language,
      })
      .then((res) => {
        if (active) setEvaluation(res);
      })
      .catch(() => {
        // Ignore transient check failure
      });
    return () => {
      active = false;
    };
  }, [media, account, language]);

  // 1. Existing Active / Paused / Completed / Failed state takes precedence
  if (existingRecord) {
    if (existingRecord.status === 'downloading' || existingRecord.status === 'queued') {
      return (
        <div className="inline-flex items-center gap-2">
          <MagneticButton
            variant="custom"
            magneticStrength="medium"
            onClick={() => onPauseDownload(existingRecord.id)}
            className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[48px] px-4 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 rounded-[14px]"
          >
            <Pause className="h-4 w-4" aria-hidden="true" />
            <span>{copy.actions.downloading}</span>
            <span className="font-mono-tabular text-[#70E000]">
              {existingRecord.status === 'queued'
                ? copy.states.queued
                : `${existingRecord.progressPercent}%`}
            </span>
          </MagneticButton>
          <MagneticButton
            variant="custom"
            magneticStrength="subtle"
            onClick={onOpenDownloadsPage}
            className="fenzo-btn fenzo-btn-outline fenzo-btn-on-dark min-h-[48px] px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 rounded-[14px]"
          >
            {copy.actions.manageDownloads}
          </MagneticButton>
        </div>
      );
    }

    if (existingRecord.status === 'paused') {
      return (
        <MagneticButton
          variant="custom"
          magneticStrength="strong"
          onClick={() => onResumeDownload(existingRecord.id)}
          className="fenzo-btn fenzo-btn-primary min-h-[48px] px-4 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 rounded-[14px]"
        >
          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          <span>{copy.actions.resume}</span>
          <span className="font-mono-tabular text-xs text-[#101114]/75">
            ({existingRecord.progressPercent}%)
          </span>
        </MagneticButton>
      );
    }

    if (existingRecord.status === 'completed') {
      const expired = isOfflineLicenseExpired(existingRecord);
      if (expired) {
        return (
          <MagneticButton
            variant="custom"
            magneticStrength="medium"
            onClick={onOpenDownloadsPage}
            className="fenzo-btn fenzo-btn-destructive min-h-[48px] px-4 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <AlertCircle className="h-4 w-4 text-[#70E000]" aria-hidden="true" />
            <span>{copy.states.expired}</span>
          </MagneticButton>
        );
      }
      return (
        <div className="inline-flex items-center gap-2">
          <MagneticButton
            variant="custom"
            magneticStrength="strong"
            onClick={() => onPlayOffline(existingRecord)}
            className="fenzo-btn fenzo-btn-primary min-h-[48px] px-4 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>{copy.actions.playOffline}</span>
          </MagneticButton>
        </div>
      );
    }

    if (existingRecord.status === 'failed') {
      return (
        <MagneticButton
          variant="custom"
          magneticStrength="medium"
          onClick={() => onRetryDownload(existingRecord.id)}
          className="fenzo-btn fenzo-btn-destructive min-h-[48px] px-4 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{copy.actions.retry}</span>
        </MagneticButton>
      );
    }
  }

  // 2. Content Not Licensed -> Explicitly disabled with clear reason
  if (evaluation && evaluation.denialCode === 'not_licensed') {
    const reason =
      evaluation.denialReason?.[language] ||
      evaluation.denialReason?.en ||
      copy.states.notLicensed;
    return (
      <div className="inline-flex flex-col gap-1">
        <button
          type="button"
          disabled
          title={reason}
          aria-disabled="true"
          className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[48px] px-4 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 rounded-[14px]"
        >
          <Lock className="h-4 w-4 text-[#9D9FA8]" aria-hidden="true" />
          <span>{copy.states.notLicensed}</span>
        </button>
        <p className="text-[11px] text-[#9D9FA8] max-w-xs leading-snug">{reason}</p>
      </div>
    );
  }

  // 3. Ready / Subscription Check / Storage Check -> Opens Quality & Permission Modal
  return (
    <MagneticButton
      variant="custom"
      magneticStrength="medium"
      onClick={onRequestDownloadModal}
      className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[50px] px-4 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 rounded-[14px]"
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      <span>{copy.actions.download}</span>
    </MagneticButton>
  );
};
