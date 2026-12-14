import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  Download,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Square,
  Trash2,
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
  ActiveTransferMetrics,
  DownloadRecord,
} from '../models/downloadModels';
import { downloadCatalogService } from '../services/downloadCatalogService';
import { isOfflineLicenseExpired } from '../utils/downloadFormatters';
import { DOWNLOADS_COPY } from '../utils/downloadsCopy';

interface SeriesSeasonDownloadsBarProps {
  media: MediaItem;
  seasonNumber: number;
  episodes: Episode[];
  language: Language;
  records: DownloadRecord[];
  onDownloadSeason: () => Promise<void> | void;
  onCancelSelected: (ids: string[]) => Promise<void> | void;
}

export const SeriesSeasonDownloadsBar: React.FC<SeriesSeasonDownloadsBarProps> = ({
  media,
  seasonNumber,
  episodes,
  language,
  records,
  onDownloadSeason,
  onCancelSelected,
}) => {
  const copy = DOWNLOADS_COPY[language];
  const [selectedQueueIds, setSelectedQueueIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const stats = useMemo(() => {
    let licensedCount = 0;
    let unlicensedCount = 0;
    let completedCount = 0;
    const activeIds: string[] = [];

    for (const ep of episodes) {
      const policy = downloadCatalogService.getMediaLicensePolicy(media, ep.id);
      if (!policy.downloadPermitted) {
        unlicensedCount += 1;
        continue;
      }
      licensedCount += 1;
      const rec = records.find(
        (r) => r.mediaId === media.id && r.episodeId === ep.id
      );
      if (rec?.status === 'completed') {
        completedCount += 1;
      } else if (
        rec &&
        (rec.status === 'downloading' || rec.status === 'queued' || rec.status === 'paused')
      ) {
        activeIds.push(rec.id);
      }
    }

    return { licensedCount, unlicensedCount, completedCount, activeIds };
  }, [episodes, media, records]);

  const activeRecords = useMemo(
    () => records.filter((r) => stats.activeIds.includes(r.id)),
    [records, stats.activeIds]
  );

  if (episodes.length === 0) return null;

  const allCompleted =
    stats.licensedCount > 0 && stats.completedCount === stats.licensedCount;

  const handleToggleQueueId = (id: string) => {
    setSelectedQueueIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSeasonDownload = async () => {
    if (busy || allCompleted || stats.licensedCount === 0) return;
    setBusy(true);
    try {
      await onDownloadSeason();
    } finally {
      setBusy(false);
    }
  };

  const handleCancelSelected = async () => {
    const targets = selectedQueueIds.length > 0 ? selectedQueueIds : stats.activeIds;
    if (targets.length === 0) return;
    await onCancelSelected(targets);
    setSelectedQueueIds([]);
  };

  return (
    <div className="mt-4 rounded-xl bg-[#F5F5F7] dark:bg-[#191A1F]/85 border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9D9FA8]">
        <span className="font-semibold text-[#101114] dark:text-[#F5F5F7] font-mono-tabular">
          {stats.licensedCount}/{episodes.length} {copy.series.seasonDownloadCount}
        </span>
        {stats.unlicensedCount > 0 && (
          <>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[#3E414A] dark:text-[#70E000]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.series.someUnlicensedNotice}</span>
            </span>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {activeRecords.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {activeRecords.map((rec) => {
              const checked = selectedQueueIds.includes(rec.id);
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => handleToggleQueueId(rec.id)}
                  aria-pressed={checked}
                  className={`fenzo-btn fenzo-btn-chip min-h-[34px] px-2.5 text-[11px] font-mono-tabular ${
                    checked ? 'is-active' : ''
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="h-3.5 w-3.5" />
                  ) : (
                    <Square className="h-3.5 w-3.5" />
                  )}
                  <span>E{rec.episodeNumber ?? '?'}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => void handleCancelSelected()}
              className="fenzo-btn fenzo-btn-destructive min-h-[34px] px-3 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {copy.actions.cancelSelectedQueued}
                {selectedQueueIds.length > 0 ? ` (${selectedQueueIds.length})` : ''}
              </span>
            </button>
          </div>
        )}

        <button
          type="button"
          disabled={busy || allCompleted || stats.licensedCount === 0}
          onClick={() => void handleSeasonDownload()}
          className={`fenzo-btn ${
            allCompleted || stats.licensedCount === 0
              ? 'fenzo-btn-secondary'
              : 'fenzo-btn-primary'
          } ${busy ? 'is-loading' : ''} min-h-[38px] px-4 py-1.5 text-xs font-bold whitespace-nowrap shrink-0`}
        >
          {allCompleted ? (
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Download className="h-4 w-4" aria-hidden="true" />
          )}
          <span>
            {allCompleted
              ? copy.series.allEpisodesDownloaded
              : `${copy.actions.downloadSeason} (${seasonNumber})`}
          </span>
        </button>
      </div>
    </div>
  );
};

interface EpisodeDownloadControlProps {
  media: MediaItem;
  episode: Episode;
  seasonNumber: number;
  language: Language;
  account: UserAccount;
  record?: DownloadRecord;
  metrics?: ActiveTransferMetrics;
  onOpenEpisodeQualityModal: (episode: Episode, seasonNumber: number) => void;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onDelete: (id: string) => void;
  onPlayOffline: (record: DownloadRecord) => void;
}

export const EpisodeDownloadControl: React.FC<EpisodeDownloadControlProps> = ({
  media,
  episode,
  seasonNumber,
  language,
  record,
  onOpenEpisodeQualityModal,
  onPause,
  onResume,
  onCancel,
  onRetry,
  onDelete,
  onPlayOffline,
}) => {
  const copy = DOWNLOADS_COPY[language];
  const policy = useMemo(
    () => downloadCatalogService.getMediaLicensePolicy(media, episode.id),
    [media, episode.id]
  );

  if (!policy.downloadPermitted) {
    return (
      <span
        title={policy.denialReason ? tText(policy.denialReason, language) : copy.states.notLicensed}
        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#9D9FA8]"
      >
        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{copy.series.episodeNotLicensed}</span>
      </span>
    );
  }

  if (!record) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onOpenEpisodeQualityModal(episode, seasonNumber);
        }}
        className="fenzo-btn fenzo-btn-secondary min-h-[32px] px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{copy.actions.download}</span>
      </button>
    );
  }

  if (record.status === 'downloading' || record.status === 'queued') {
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center gap-1.5"
      >
        <span className="font-mono-tabular text-xs font-semibold text-[#3E414A] dark:text-[#70E000]">
          {record.status === 'queued' ? copy.states.queued : `${record.progressPercent}%`}
        </span>
        <button
          type="button"
          aria-label={copy.actions.pause}
          onClick={() => onPause(record.id)}
          className="fenzo-btn fenzo-btn-icon h-7 w-7"
        >
          <Pause className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label={copy.actions.cancel}
          onClick={() => onCancel(record.id)}
          className="fenzo-btn fenzo-btn-icon fenzo-btn-icon-gold h-7 w-7"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  if (record.status === 'paused') {
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center gap-1.5"
      >
        <span className="font-mono-tabular text-[11px] text-[#9D9FA8]">
          {copy.states.paused} · {record.progressPercent}%
        </span>
        <button
          type="button"
          aria-label={copy.actions.resume}
          onClick={() => onResume(record.id)}
          className="fenzo-btn fenzo-btn-icon fenzo-btn-icon-gold h-7 w-7"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
        </button>
        <button
          type="button"
          aria-label={copy.actions.cancel}
          onClick={() => onCancel(record.id)}
          className="fenzo-btn fenzo-btn-icon h-7 w-7"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  if (record.status === 'failed') {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRetry(record.id);
        }}
        className="fenzo-btn fenzo-btn-destructive min-h-[30px] px-2.5 text-xs font-semibold"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>{copy.actions.retry}</span>
      </button>
    );
  }

  const expired = isOfflineLicenseExpired(record);
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="flex items-center gap-1.5"
    >
      <button
        type="button"
        onClick={() => onPlayOffline(record)}
        className={`fenzo-btn ${
          expired ? 'fenzo-btn-destructive' : 'fenzo-btn-play'
        } min-h-[30px] px-2.5 text-xs font-semibold whitespace-nowrap shrink-0`}
      >
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{expired ? copy.states.expired : copy.actions.playOffline}</span>
      </button>
      <button
        type="button"
        aria-label={copy.actions.remove}
        onClick={() => onDelete(record.id)}
        className="fenzo-btn fenzo-btn-icon fenzo-btn-icon-gold h-7 w-7"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
