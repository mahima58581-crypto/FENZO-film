import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckSquare,
  Film,
  Play,
  ShieldCheck,
  Square,
  Trash2,
} from 'lucide-react';
import { MediaImage } from '../../../components/MediaImage';
import { Language, tText } from '../../../types/streaming';
import { DownloadRecord } from '../models/downloadModels';
import {
  LibraryFilterType,
  LibrarySortType,
  storageService,
} from '../services/storageService';
import {
  formatBytes,
  formatDownloadDate,
  isOfflineLicenseExpired,
} from '../utils/downloadFormatters';
import { DOWNLOADS_COPY } from '../utils/downloadsCopy';

interface DownloadedLibrarySectionProps {
  records: DownloadRecord[];
  language: Language;
  onPlayOffline: (record: DownloadRecord) => void;
  onDelete: (id: string) => void;
  onDeleteMany: (ids: string[]) => void;
  onOpenDetails: (mediaId: string) => void;
  onExploreCatalog: () => void;
}

export const DownloadedLibrarySection: React.FC<DownloadedLibrarySectionProps> = ({
  records,
  language,
  onPlayOffline,
  onDelete,
  onDeleteMany,
  onOpenDetails,
  onExploreCatalog,
}) => {
  const copy = DOWNLOADS_COPY[language];
  const [filter, setFilter] = useState<LibraryFilterType>('all');
  const [sort, setSort] = useState<LibrarySortType>('newest');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const visibleRecords = useMemo(
    () => storageService.filterAndSortRecords(records, filter, sort),
    [records, filter, sort]
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    onDeleteMany(selectedIds);
    setSelectedIds([]);
  };

  return (
    <section aria-labelledby="downloaded-library-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="downloaded-library-heading"
          className="text-lg sm:text-xl font-bold text-[#101114] dark:text-[#F5F5F7]"
        >
          {copy.sections.downloadedTitle}
          <span className="ms-2 font-mono-tabular text-sm font-semibold text-[#3E414A] dark:text-[#70E000]">
            ({records.length})
          </span>
        </h2>

        {records.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Media Type Filter */}
            <div className="inline-flex items-center gap-1 rounded-[10px] bg-[#191A1F]/90 p-1 border border-[#9D9FA8]/30">
              {(
                [
                  { id: 'all', label: copy.library.filterAll },
                  { id: 'movie', label: copy.library.filterMovies },
                  { id: 'series', label: copy.library.filterSeries },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  aria-pressed={filter === tab.id}
                  className={`fenzo-btn fenzo-btn-chip fenzo-btn-on-dark min-h-[32px] px-3 text-xs font-semibold whitespace-nowrap shrink-0 ${
                    filter === tab.id ? 'is-active' : ''
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Sort Selector */}
            <select
              aria-label="Sort downloaded items"
              value={sort}
              onChange={(e) => setSort(e.target.value as LibrarySortType)}
              className="min-h-[38px] rounded-[10px] bg-[#191A1F] px-3 text-xs font-semibold text-[#F5F5F7] border border-[#9D9FA8]/35 focus:outline-none focus:ring-2 focus:ring-[#9D9FA8]"
            >
              <option value="newest">{copy.library.sortNewest}</option>
              <option value="largest">{copy.library.sortLargest}</option>
              <option value="expiring">{copy.library.sortExpiring}</option>
            </select>

            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={handleDeleteSelected}
                className="fenzo-btn fenzo-btn-destructive min-h-[38px] px-3.5 text-xs font-bold whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {copy.actions.deleteSelected} ({selectedIds.length})
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      {records.length === 0 ? (
        <div className="fenzo-downloads-surface rounded-2xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#191A1F]/8 dark:bg-[#101114] text-[#3E414A] dark:text-[#70E000] border border-[#9D9FA8]/25 dark:border-[#9D9FA8]/25">
            <Film className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-3 text-base font-bold text-[#101114] dark:text-[#F5F5F7]">
            {copy.sections.downloadedEmptyTitle}
          </p>
          <p className="mt-1.5 max-w-md mx-auto text-xs sm:text-sm text-[#9D9FA8]">
            {copy.sections.downloadedEmptyDesc}
          </p>
          <button
            type="button"
            onClick={onExploreCatalog}
            className="fenzo-btn fenzo-btn-primary mt-5 min-h-[42px] px-5 py-2 text-xs sm:text-sm"
          >
            {copy.actions.exploreCatalog}
          </button>
        </div>
      ) : visibleRecords.length === 0 ? (
        <div className="fenzo-downloads-surface rounded-2xl p-6 text-center text-sm text-[#9D9FA8]">
          {copy.sections.downloadedEmptyTitle}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visibleRecords.map((rec) => {
            const expired = isOfflineLicenseExpired(rec);
            const isSelected = selectedIds.includes(rec.id);

            return (
              <article
                key={rec.id}
                className="fenzo-downloads-surface rounded-2xl p-4 flex flex-col sm:flex-row gap-4 transition-colors"
              >
                <div className="relative w-full sm:w-36 aspect-video sm:aspect-[16/10] shrink-0 overflow-hidden rounded-xl bg-[#101114]">
                  <MediaImage
                    src={rec.posterUrl}
                    alt={tText(rec.title, language)}
                    className="h-full w-full"
                  />
                  <button
                    type="button"
                    onClick={() => toggleSelect(rec.id)}
                    aria-label={isSelected ? copy.actions.clearSelection : copy.actions.selectAll}
                    aria-pressed={isSelected}
                    className={`fenzo-btn fenzo-btn-icon ${isSelected ? 'fenzo-btn-icon-gold is-active' : 'fenzo-btn-on-dark'} absolute top-2 start-2 h-7 w-7`}
                  >
                    {isSelected ? (
                      <CheckSquare className="h-4 w-4 text-[#101114]" />
                    ) : (
                      <Square className="h-4 w-4" />
                    )}
                  </button>
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenDetails(rec.mediaId)}
                        className="text-start min-w-0 cursor-pointer group"
                      >
                        <h3 className="text-sm sm:text-base font-bold text-[#101114] dark:text-[#F5F5F7] group-hover:text-[#3E414A] dark:group-hover:text-[#70E000] transition-colors truncate">
                          {tText(rec.title, language)}
                          {rec.episodeNumber
                            ? ` · S${rec.seasonNumber ?? 1} E${rec.episodeNumber}`
                            : ''}
                        </h3>
                      </button>

                      <span className="font-mono-tabular text-xs font-bold text-[#3E414A] dark:text-[#70E000] shrink-0">
                        {formatBytes(rec.totalBytes ?? rec.downloadedBytes, language)}
                      </span>
                    </div>

                    {rec.episodeTitle && (
                      <p className="mt-0.5 text-xs text-[#9D9FA8] truncate">
                        {tText(rec.episodeTitle, language)}
                      </p>
                    )}

                    <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9D9FA8]">
                      <span className="font-semibold text-[#101114] dark:text-[#F5F5F7]">
                        {tText(rec.qualityLabel, language)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{rec.resolution}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-mono-tabular">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        <span>
                          {copy.library.downloadedOn}:{' '}
                          {formatDownloadDate(rec.completedAt ?? rec.updatedAt, language)}
                        </span>
                      </span>
                    </div>

                    {rec.offlineLicense?.expiresAt && (
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs">
                        {expired ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#9D9FA8]">
                            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{copy.library.licenseExpiredMsg}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#3E414A] dark:text-[#70E000] font-mono-tabular">
                            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {copy.library.licenseExpiresOn}:{' '}
                              {formatDownloadDate(rec.offlineLicense.expiresAt, language)}
                            </span>
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={expired}
                      onClick={() => onPlayOffline(rec)}
                      className={`fenzo-btn ${
                        expired ? 'fenzo-btn-secondary' : 'fenzo-btn-play'
                      } min-h-[38px] px-4 py-1.5 text-xs font-bold whitespace-nowrap shrink-0`}
                    >
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>{expired ? copy.states.expired : copy.actions.playOffline}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(rec.id)}
                      className="fenzo-btn fenzo-btn-destructive min-h-[38px] px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copy.actions.remove}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
