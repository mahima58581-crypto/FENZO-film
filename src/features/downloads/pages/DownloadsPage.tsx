import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  HardDrive,
  Smartphone,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { Language } from '../../../types/streaming';
import {
  ActiveTransferMetrics,
  DownloadRecord,
  RegisteredOfflineDevice,
  StorageSummary,
} from '../models/downloadModels';
import { ActiveDownloadsSection } from '../components/ActiveDownloadsSection';
import { DownloadedLibrarySection } from '../components/DownloadedLibrarySection';
import { FailedDownloadsSection } from '../components/FailedDownloadsSection';
import { SecurityAndArchitectureNotice } from '../components/SecurityAndArchitectureNotice';
import { StorageManagerSection } from '../components/StorageManagerSection';
import { formatBytes } from '../utils/downloadFormatters';
import { DOWNLOADS_COPY } from '../utils/downloadsCopy';
import { MagneticButton } from '../../../components/ui/MagneticButton';

export type DownloadsPageTab = 'all' | 'active' | 'downloaded' | 'failed' | 'storage';

interface DownloadsPageProps {
  language: Language;
  isOffline: boolean;
  canInstallPwa: boolean;
  onInstallPwa: () => Promise<boolean>;
  activeDownloads: DownloadRecord[];
  completedDownloads: DownloadRecord[];
  failedDownloads: DownloadRecord[];
  metricsMap: Record<string, ActiveTransferMetrics>;
  storageSummary: StorageSummary;
  devices: RegisteredOfflineDevice[];
  currentDeviceId: string;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onDelete: (id: string) => void;
  onDeleteMany: (ids: string[]) => void;
  onDeleteAll: () => Promise<void>;
  onRevokeDevice: (deviceId: string) => void;
  onPlayOffline: (record: DownloadRecord) => void;
  onOpenDetails: (mediaId: string) => void;
  onExploreCatalog: () => void;
}

export const DownloadsPage: React.FC<DownloadsPageProps> = ({
  language,
  isOffline,
  canInstallPwa,
  onInstallPwa,
  activeDownloads,
  completedDownloads,
  failedDownloads,
  metricsMap,
  storageSummary,
  devices,
  currentDeviceId,
  onPause,
  onResume,
  onCancel,
  onRetry,
  onDelete,
  onDeleteMany,
  onDeleteAll,
  onRevokeDevice,
  onPlayOffline,
  onOpenDetails,
  onExploreCatalog,
}) => {
  const copy = DOWNLOADS_COPY[language];
  const [activeTab, setActiveTab] = useState<DownloadsPageTab>('all');

  const showActive = activeTab === 'all' || activeTab === 'active';
  const showDownloaded = activeTab === 'all' || activeTab === 'downloaded';
  const showFailed =
    activeTab === 'failed' || (activeTab === 'all' && failedDownloads.length > 0);
  const showStorage = activeTab === 'all' || activeTab === 'storage';

  return (
    <div className="min-h-[85vh] bg-[#F5F5F7] dark:bg-[#101114] pb-24 md:pb-16">
      {/* Electric Noir Header */}
      <header className="relative overflow-hidden border-b border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25 bg-[#F5F5F7] dark:bg-[#191A1F]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 fenzo-downloads-hero-glow"
        />

        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#3E414A] dark:text-[#70E000]">
                {copy.pageKicker}
              </p>
              <h1 className="mt-1.5 text-2xl sm:text-4xl font-extrabold tracking-tight text-[#101114] dark:text-[#F5F5F7]">
                {copy.pageTitle}
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-[#191A1F]/80 dark:text-[#9D9FA8] leading-relaxed">
                {copy.pageSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-2 min-h-[38px] px-3.5 rounded-xl text-xs font-semibold border ${
                  isOffline
                    ? 'bg-[#191A1F]/10 dark:bg-[#101114] text-[#101114] dark:text-[#70E000] border-[#9D9FA8]/40 dark:border-[#70E000]/40'
                    : 'bg-[#3E414A]/12 text-[#3E414A] dark:text-[#70E000] border-[#9D9FA8]/35 dark:border-[#70E000]/35'
                }`}
              >
                {isOffline ? (
                  <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{isOffline ? copy.offlineStatus : copy.onlineStatus}</span>
              </span>

              {canInstallPwa && (
                <MagneticButton
                  variant="custom"
                  magneticStrength="strong"
                  type="button"
                  onClick={() => void onInstallPwa()}
                  className="fenzo-btn fenzo-btn-primary min-h-[38px] px-4 text-xs"
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.installApp}</span>
                </MagneticButton>
              )}
            </div>
          </div>

          {/* Summary Telemetry Row */}
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="fenzo-downloads-surface rounded-xl px-4 py-3">
              <div className="flex items-center justify-between text-xs text-[#9D9FA8]">
                <span>{copy.summary.activeCount}</span>
                <Download className="h-3.5 w-3.5 text-[#3E414A] dark:text-[#70E000]" />
              </div>
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
                {activeDownloads.length}
              </p>
            </div>

            <div className="fenzo-downloads-surface rounded-xl px-4 py-3">
              <div className="flex items-center justify-between text-xs text-[#9D9FA8]">
                <span>{copy.summary.downloadedCount}</span>
                <CheckCircle2 className="h-3.5 w-3.5 text-[#3E414A] dark:text-[#70E000]" />
              </div>
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
                {completedDownloads.length}
              </p>
            </div>

            <div className="fenzo-downloads-surface rounded-xl px-4 py-3">
              <div className="flex items-center justify-between text-xs text-[#9D9FA8]">
                <span>{copy.summary.failedCount}</span>
                <AlertCircle className="h-3.5 w-3.5 text-[#9D9FA8]" />
              </div>
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#101114] dark:text-[#F5F5F7]">
                {failedDownloads.length}
              </p>
            </div>

            <div className="fenzo-downloads-surface rounded-xl px-4 py-3">
              <div className="flex items-center justify-between text-xs text-[#9D9FA8]">
                <span>{copy.summary.usedStorage}</span>
                <HardDrive className="h-3.5 w-3.5 text-[#3E414A] dark:text-[#70E000]" />
              </div>
              <p className="mt-1 font-mono-tabular text-xl font-bold text-[#3E414A] dark:text-[#70E000]">
                {formatBytes(storageSummary.fenzoUsedBytes, language)}
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'all', label: copy.tabs.all },
                {
                  id: 'active',
                  label: `${copy.tabs.active} (${activeDownloads.length})`,
                },
                {
                  id: 'downloaded',
                  label: `${copy.tabs.downloaded} (${completedDownloads.length})`,
                },
                {
                  id: 'failed',
                  label: `${copy.tabs.failed} (${failedDownloads.length})`,
                },
                { id: 'storage', label: copy.tabs.storage },
              ] as const
            ).map((tab) => (
              <MagneticButton
                key={tab.id}
                variant="custom"
                magneticStrength="subtle"
                maxOffset={3}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`fenzo-btn min-h-[40px] px-4 py-2 text-xs sm:text-sm ${
                  activeTab === tab.id
                    ? 'fenzo-btn-primary'
                    : 'fenzo-btn-secondary'
                }`}
              >
                {tab.label}
              </MagneticButton>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 space-y-10">
        {showActive && (
          <ActiveDownloadsSection
            records={activeDownloads}
            metricsMap={metricsMap}
            language={language}
            onPause={onPause}
            onResume={onResume}
            onCancel={onCancel}
          />
        )}

        {showDownloaded && (
          <DownloadedLibrarySection
            records={completedDownloads}
            language={language}
            onPlayOffline={onPlayOffline}
            onDelete={onDelete}
            onDeleteMany={onDeleteMany}
            onOpenDetails={onOpenDetails}
            onExploreCatalog={onExploreCatalog}
          />
        )}

        {showFailed && (
          <FailedDownloadsSection
            records={failedDownloads}
            language={language}
            onRetry={onRetry}
            onRemove={onDelete}
          />
        )}

        {showStorage && (
          <StorageManagerSection
            summary={storageSummary}
            devices={devices}
            currentDeviceId={currentDeviceId}
            language={language}
            onRevokeDevice={onRevokeDevice}
            onDeleteAll={onDeleteAll}
          />
        )}

        <SecurityAndArchitectureNotice language={language} />
      </div>
    </div>
  );
};
