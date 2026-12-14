import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  CreditCard,
  Download,
  FileVideo,
  HardDrive,
  Lock,
  ShieldCheck,
  Subtitles,
  Volume2,
  X,
} from 'lucide-react';
import {
  Episode,
  Language,
  MediaItem,
  tText,
  UserAccount,
} from '../../../types/streaming';
import {
  DownloadPermissionEvaluation,
  LicensedMediaVersion,
} from '../models/downloadModels';
import { downloadService } from '../services/downloadService';
import { formatBytes } from '../utils/downloadFormatters';
import { DOWNLOADS_COPY } from '../utils/downloadsCopy';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface DownloadQualityModalProps {
  isOpen: boolean;
  media: MediaItem;
  episode?: Episode;
  seasonNumber?: number;
  language: Language;
  account: UserAccount;
  onClose: () => void;
  onConfirmDownload: (version: LicensedMediaVersion) => Promise<void> | void;
  onOpenMembership?: () => void;
  onOpenDownloadsPage?: () => void;
}

export const DownloadQualityModal: React.FC<DownloadQualityModalProps> = ({
  isOpen,
  media,
  episode,
  seasonNumber,
  language,
  account,
  onClose,
  onConfirmDownload,
  onOpenMembership,
  onOpenDownloadsPage,
}) => {
  const copy = DOWNLOADS_COPY[language];
  const [evaluation, setEvaluation] = useState<DownloadPermissionEvaluation | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setLoading(true);
    downloadService
      .inspectDownloadAvailability({
        media,
        episodeId: episode?.id,
        account,
        language,
      })
      .then((res) => {
        if (!active) return;
        setEvaluation(res);
        setSelectedVersionId(res.eligibleVersions[0]?.versionId ?? null);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, media, episode?.id, account, language]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const localizedTitle = tText(media.title, language);
  const episodeTitle = episode ? tText(episode.title, language) : null;
  const selectedVersion =
    evaluation?.eligibleVersions.find((v) => v.versionId === selectedVersionId) ??
    evaluation?.eligibleVersions[0] ??
    null;

  const handleConfirm = async () => {
    if (!selectedVersion || !evaluation?.allowed || submitting) return;
    setSubmitting(true);
    try {
      await onConfirmDownload(selectedVersion);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={copy.modal.title}
      onClick={onClose}
      className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="fenzo-modal-panel relative w-full max-w-xl rounded-2xl overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#9D9FA8]/60 to-transparent"
        />
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-4 border-b border-[#9D9FA8]/20">
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-wider uppercase text-[#3E414A] dark:text-[#70E000]">
              {copy.modal.title}
            </p>
            <h2 className="mt-1 text-lg sm:text-xl font-bold text-[#101114] dark:text-[#F5F5F7] truncate">
              {localizedTitle}
              {episodeTitle
                ? ` · S${seasonNumber ?? 1} E${episode?.number} — ${episodeTitle}`
                : ''}
            </h2>
            <p className="mt-1 text-xs text-[#9D9FA8] leading-relaxed">
              {copy.modal.subtitle}
            </p>
          </div>
          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="subtle"
            onClick={onClose}
            aria-label={copy.actions.close}
            className="fenzo-btn fenzo-btn-icon h-9 w-9 shrink-0"
          >
            <X className="h-4 w-4" />
          </MagneticButton>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {loading ? (
            <div className="space-y-3 py-4">
              <div className="fenzo-skeleton h-16 rounded-xl" />
              <div className="fenzo-skeleton h-12 rounded-xl" />
            </div>
          ) : !evaluation ? (
            <div className="rounded-xl border border-[#9D9FA8]/35 bg-[#3E414A]/10 p-4 text-sm text-[#101114] dark:text-[#F5F5F7]">
              {copy.modal.noVersionsAvailable}
            </div>
          ) : !evaluation.allowed ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#9D9FA8]/40 bg-[#3E414A]/12 p-4 flex items-start gap-3">
                {evaluation.denialCode === 'not_licensed' ? (
                  <Lock className="h-5 w-5 text-[#3E414A] dark:text-[#70E000] shrink-0 mt-0.5" />
                ) : evaluation.denialCode === 'subscription_required' ? (
                  <CreditCard className="h-5 w-5 text-[#3E414A] dark:text-[#70E000] shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-[#3E414A] dark:text-[#70E000] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-bold text-[#101114] dark:text-[#F5F5F7]">
                    {evaluation.denialCode === 'not_licensed'
                      ? copy.states.notLicensed
                      : evaluation.denialCode === 'subscription_required'
                      ? copy.states.subscriptionRequired
                      : evaluation.denialCode === 'insufficient_storage'
                      ? copy.states.insufficientStorage
                      : copy.states.incompatibleBrowser}
                  </p>
                  <p className="text-xs sm:text-sm text-[#191A1F]/85 dark:text-[#9D9FA8] leading-relaxed">
                    {evaluation.denialReason
                      ? tText(evaluation.denialReason, language)
                      : copy.modal.noVersionsAvailable}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2.5">
                {evaluation.denialCode === 'subscription_required' && onOpenMembership && (
                  <MagneticButton
                    type="button"
                    variant="custom"
                    magneticStrength="strong"
                    onClick={() => {
                      onClose();
                      onOpenMembership();
                    }}
                    className="fenzo-btn fenzo-btn-primary min-h-[42px] px-4 py-2 text-xs sm:text-sm"
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>{copy.actions.manageMembership}</span>
                  </MagneticButton>
                )}
                {(evaluation.denialCode === 'insufficient_storage' ||
                  evaluation.denialCode === 'device_limit_reached') &&
                  onOpenDownloadsPage && (
                    <MagneticButton
                      type="button"
                      variant="custom"
                      magneticStrength="strong"
                      onClick={() => {
                        onClose();
                        onOpenDownloadsPage();
                      }}
                      className="fenzo-btn fenzo-btn-primary min-h-[42px] px-4 py-2 text-xs sm:text-sm"
                    >
                      <HardDrive className="h-4 w-4" />
                      <span>{copy.actions.manageDownloads}</span>
                    </MagneticButton>
                  )}
                <MagneticButton
                  type="button"
                  variant="custom"
                  magneticStrength="medium"
                  onClick={onClose}
                  className="fenzo-btn fenzo-btn-secondary min-h-[42px] px-4 py-2 text-xs sm:text-sm"
                >
                  {copy.actions.close}
                </MagneticButton>
              </div>
            </div>
          ) : (
            <>
              {/* Real Licensed Versions List */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#9D9FA8]">
                  <span>{copy.modal.selectQuality}</span>
                  <span className="inline-flex items-center gap-1.5 text-[#3E414A] dark:text-[#70E000]">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tText(evaluation.policy.rightsHolderNote, language)}</span>
                  </span>
                </div>

                {evaluation.eligibleVersions.length === 0 ? (
                  <p className="text-sm text-[#9D9FA8]">
                    {copy.modal.noVersionsAvailable}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {evaluation.eligibleVersions.map((ver) => {
                      const isSelected = ver.versionId === selectedVersion?.versionId;
                      return (
                        <button
                          key={ver.versionId}
                          type="button"
                          onClick={() => setSelectedVersionId(ver.versionId)}
                          className={`w-full rounded-[10px] p-4 text-start transition-all border cursor-pointer ${
                            isSelected
                              ? 'bg-[#191A1F] border-[#9D9FA8] shadow-[0_0_20px_-6px_rgba(157,159,168,0.45)]'
                              : 'bg-[#101114]/90 border-[#9D9FA8]/30 hover:border-[#9D9FA8]/70'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border ${
                                  isSelected
                                    ? 'bg-[#70E000] border-[#70E000] text-[#101114]'
                                    : 'border-[#9D9FA8]/45 bg-[#191A1F]'
                                }`}
                              >
                                {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                              </span>
                              <span className="text-sm font-bold text-[#F5F5F7]">
                                {tText(ver.tierLabel, language)}
                              </span>
                              {ver.isPrototypeTestFile && (
                                <span className="text-[11px] font-medium text-[#70E000]">
                                  · {copy.states.prototypeBadge}
                                </span>
                              )}
                            </div>

                            <span className="font-mono-tabular text-xs sm:text-sm font-bold text-[#70E000] shrink-0">
                              {ver.fileSizeBytes !== null
                                ? formatBytes(ver.fileSizeBytes, language)
                                : copy.modal.sizeUnknown}
                            </span>
                          </div>

                          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9D9FA8] ps-7">
                            <span className="font-mono-tabular">
                              {copy.modal.resolution}: {ver.resolution}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">
                              {copy.modal.format}: {ver.format}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" aria-hidden="true" />
                              <span>{copy.modal.etaUnavailable}</span>
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Metadata & Storage Summary */}
              {selectedVersion && (
                <div className="rounded-xl bg-[#191A1F]/8 dark:bg-[#101114]/80 border border-[#9D9FA8]/25 p-3.5 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[#9D9FA8]">
                      <HardDrive className="h-3.5 w-3.5 text-[#3E414A] dark:text-[#70E000]" />
                      <span>{copy.modal.storageCheck}</span>
                    </span>
                    <span className="font-mono-tabular font-semibold text-[#101114] dark:text-[#F5F5F7]">
                      {evaluation.storageEstimate.estimateSupported &&
                      evaluation.storageEstimate.browserAvailableBytes !== null
                        ? `${formatBytes(
                            evaluation.storageEstimate.browserAvailableBytes,
                            language
                          )} ${copy.modal.storageAvailable}`
                        : copy.modal.storageUnsupported}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[#9D9FA8]">
                      <Subtitles className="h-3.5 w-3.5 text-[#3E414A] dark:text-[#70E000]" />
                      <span>{copy.modal.subtitlesIncluded}</span>
                    </span>
                    <span className="font-medium text-[#101114] dark:text-[#F5F5F7]">
                      {selectedVersion.subtitleTracks
                        .map((s) => tText(s.label, language))
                        .join(' · ')}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[#9D9FA8]">
                      <Volume2 className="h-3.5 w-3.5 text-[#3E414A] dark:text-[#70E000]" />
                      <span>{copy.modal.audioIncluded}</span>
                    </span>
                    <span className="font-medium text-[#101114] dark:text-[#F5F5F7]">
                      {selectedVersion.audioTracks
                        .map((a) => tText(a.label, language))
                        .join(' · ')}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[#9D9FA8]">
                      <FileVideo className="h-3.5 w-3.5 text-[#3E414A] dark:text-[#70E000]" />
                      <span>{copy.modal.licenseWindow}</span>
                    </span>
                    <span className="font-mono-tabular font-semibold text-[#3E414A] dark:text-[#70E000]">
                      {evaluation.policy.offlineValidityDays} {copy.modal.licenseDaysUnit}
                    </span>
                  </div>
                </div>
              )}

              {/* Honest Prototype Notice */}
              <p className="text-[11px] leading-relaxed text-[#9D9FA8] border-s-2 border-[#9D9FA8] dark:border-[#70E000] ps-3">
                {copy.modal.prototypeNotice}
              </p>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-[11px] text-[#9D9FA8]">
                  {copy.modal.confirmNote}
                </span>

                <div className="flex items-center gap-2.5 ms-auto">
                  <MagneticButton
                    type="button"
                    variant="custom"
                    magneticStrength="medium"
                    onClick={onClose}
                    className="fenzo-btn fenzo-btn-secondary min-h-[42px] px-4 py-2 text-xs sm:text-sm"
                  >
                    {copy.actions.cancelAction}
                  </MagneticButton>
                  <MagneticButton
                    type="button"
                    variant="custom"
                    magneticStrength="strong"
                    disabled={!selectedVersion || submitting}
                    onClick={() => void handleConfirm()}
                    className={`fenzo-btn fenzo-btn-primary ${submitting ? 'is-loading' : ''} min-h-[42px] px-5 py-2 text-xs sm:text-sm whitespace-nowrap shrink-0`}
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{copy.actions.startDownload}</span>
                  </MagneticButton>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
