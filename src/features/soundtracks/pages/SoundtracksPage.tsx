import React, { useMemo, useRef, useState } from 'react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { SoundTrackAlbum, SoundTrackTrack, SoundtrackGenre } from '../models/soundtrackModel';
import { FENZO_SOUNDTRACKS } from '../data/soundtracksData';
import { SOUNDTRACKS_COPY } from '../utils/soundtrackCopy';
import { ComposerSpotlightSection } from '../components/ComposerSpotlightSection';
import { ExclusiveAlbumShowcase } from '../components/ExclusiveAlbumShowcase';
import { SoundtrackCard } from '../components/SoundtrackCard';
import { SoundtracksDiscoverySections } from '../components/SoundtracksDiscoverySections';
import {
  SoundtrackMediaTypeFilter,
  SoundtrackSortMode,
  SoundtracksFilterBar,
} from '../components/SoundtracksFilterBar';
import { SoundtracksHero } from '../components/SoundtracksHero';
import '../styles/soundtracks.css';

interface SoundtracksPageProps {
  catalog: MediaItem[];
  language: Language;
  watchlist: string[];
  initialAlbumId?: string | null;
  currentAlbum?: SoundTrackAlbum | null;
  currentTrack?: SoundTrackTrack | null;
  isAudioPlaying?: boolean;
  onOpenDetails: (item: MediaItem) => void;
  onToggleWatchlist: (id: string) => void;
  onSelectAlbum: (album: SoundTrackAlbum) => void;
  onPlayTrack: (album: SoundTrackAlbum, track: SoundTrackTrack) => void;
  onTogglePlay?: () => void;
  onOpenComposerProfile?: (personId: string) => void;
  onShowToast: (msg: string) => void;
}

export const SoundtracksPage: React.FC<SoundtracksPageProps> = ({
  catalog,
  language,
  currentAlbum = null,
  currentTrack = null,
  isAudioPlaying = false,
  onSelectAlbum,
  onPlayTrack,
  onTogglePlay,
  onOpenComposerProfile,
}) => {
  const copy = SOUNDTRACKS_COPY[language];
  const discoveryAnchorRef = useRef<HTMLDivElement | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<SoundtrackGenre | 'all'>('all');
  const [selectedComposer, setSelectedComposer] = useState<string | 'all'>('all');
  const [selectedMediaType, setSelectedMediaType] = useState<SoundtrackMediaTypeFilter>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [sortMode, setSortMode] = useState<SoundtrackSortMode>('featured');

  const mediaById = useMemo(() => {
    const map = new Map<string, MediaItem>();
    catalog.forEach((m) => map.set(m.id, m));
    return map;
  }, [catalog]);

  const composers = useMemo(() => {
    const set = new Set<string>();
    FENZO_SOUNDTRACKS.forEach((a) => set.add(tText(a.composer, language)));
    return Array.from(set);
  }, [language]);

  const years = useMemo(() => {
    const set = new Set<number>();
    FENZO_SOUNDTRACKS.forEach((a) => set.add(a.releaseYear));
    return Array.from(set).sort((a, b) => b - a);
  }, []);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedGenre !== 'all' ||
    selectedComposer !== 'all' ||
    selectedMediaType !== 'all' ||
    selectedYear !== 'all' ||
    sortMode !== 'featured';

  const filteredAlbums = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const matched = FENZO_SOUNDTRACKS.filter((album) => {
      const albumTitle = tText(album.title, language).toLowerCase();
      const albumTitleEn = album.title.en.toLowerCase();
      const composerName = tText(album.composer, language).toLowerCase();
      const composerNameEn = album.composer.en.toLowerCase();
      const media = mediaById.get(album.mediaId);
      const mediaTitle = media ? tText(media.title, language).toLowerCase() : '';
      const mediaTitleEn = media ? media.title.en.toLowerCase() : '';

      const matchesSearch =
        !q ||
        albumTitle.includes(q) ||
        albumTitleEn.includes(q) ||
        composerName.includes(q) ||
        composerNameEn.includes(q) ||
        mediaTitle.includes(q) ||
        mediaTitleEn.includes(q);

      const matchesGenre = selectedGenre === 'all' || album.genre === selectedGenre;
      const matchesComposer =
        selectedComposer === 'all' || tText(album.composer, language) === selectedComposer;
      const matchesMediaType =
        selectedMediaType === 'all' || media?.type === selectedMediaType;
      const matchesYear =
        selectedYear === 'all' || String(album.releaseYear) === selectedYear;

      return (
        matchesSearch &&
        matchesGenre &&
        matchesComposer &&
        matchesMediaType &&
        matchesYear
      );
    });

    if (sortMode === 'newest') {
      return [...matched].sort((a, b) => b.releaseYear - a.releaseYear);
    }
    if (sortMode === 'oldest') {
      return [...matched].sort((a, b) => a.releaseYear - b.releaseYear);
    }
    if (sortMode === 'tracks') {
      return [...matched].sort((a, b) => b.trackCount - a.trackCount);
    }
    if (sortMode === 'duration') {
      return [...matched].sort((a, b) => b.totalDurationSeconds - a.totalDurationSeconds);
    }
    return matched;
  }, [
    searchQuery,
    selectedGenre,
    selectedComposer,
    selectedMediaType,
    selectedYear,
    sortMode,
    language,
    mediaById,
  ]);

  const featuredAlbums = useMemo(() => FENZO_SOUNDTRACKS.filter((a) => a.isFeatured), []);
  const totalTracksCount = useMemo(
    () => FENZO_SOUNDTRACKS.reduce((sum, a) => sum + a.tracks.length, 0),
    []
  );

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedGenre('all');
    setSelectedComposer('all');
    setSelectedMediaType('all');
    setSelectedYear('all');
    setSortMode('featured');
  };

  const handleFilterByComposer = (composerName: string) => {
    setSelectedComposer(composerName);
    discoveryAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="fenzo-st-canvas min-h-screen pb-32">
      <SoundtracksHero
        language={language}
        catalog={catalog}
        featuredAlbum={featuredAlbums[0] ?? FENZO_SOUNDTRACKS[0]}
        currentAlbum={currentAlbum}
        currentTrack={currentTrack}
        isAudioPlaying={isAudioPlaying}
        totalAlbumsCount={FENZO_SOUNDTRACKS.length}
        totalTracksCount={totalTracksCount}
        onPlayAlbum={(album, track) => {
          const playable = track ?? album.tracks.find((t) => t.isPlayable) ?? album.tracks[0];
          if (playable) onPlayTrack(album, playable);
        }}
        onTogglePlay={onTogglePlay}
        onOpenAlbum={onSelectAlbum}
        onExploreAlbums={() =>
          discoveryAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      />

      <div
        ref={discoveryAnchorRef}
        className="fenzo-shell pt-8 space-y-12 scroll-mt-20"
      >
        {/* Horizontal Search & Multi-Facet Filter Toolbar */}
        <SoundtracksFilterBar
          language={language}
          searchQuery={searchQuery}
          selectedGenre={selectedGenre}
          selectedComposer={selectedComposer}
          selectedMediaType={selectedMediaType}
          selectedYear={selectedYear}
          sortMode={sortMode}
          composers={composers}
          years={years}
          hasActiveFilters={hasActiveFilters}
          filteredCount={filteredAlbums.length}
          onSearchChange={setSearchQuery}
          onGenreChange={setSelectedGenre}
          onComposerChange={setSelectedComposer}
          onMediaTypeChange={setSelectedMediaType}
          onYearChange={setSelectedYear}
          onSortChange={setSortMode}
          onResetFilters={resetAllFilters}
        />

        {/* Filtered Results View vs Full Curated Experience */}
        {hasActiveFilters ? (
          <section className="space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-black text-[#141815] dark:text-[#F5F7F5]">
                {copy.activeResultsLabel} ({filteredAlbums.length})
              </h2>
            </div>

            {filteredAlbums.length === 0 ? (
              <div className="fenzo-st-surface flex flex-col items-center justify-center gap-3 rounded-[20px] p-12 text-center">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-[14px] border border-[#111412]/10 dark:border-white/10 bg-[#F4F6F5] dark:bg-[#0B0D0E] text-[#555E58] dark:text-[#92999A]">
                  <AppIcon name="nav.search" size="md" />
                </span>
                <h3 className="text-base font-extrabold text-[#141815] dark:text-[#F5F7F5]">{copy.noResults}</h3>
                <p className="max-w-md text-xs sm:text-sm text-[#555E58] dark:text-[#92999A] leading-relaxed">
                  {copy.noResultsDesc}
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-1 inline-flex items-center gap-2 rounded-[11px] bg-[#70E000] px-4 py-2 text-xs font-black text-[#0B0D0E] hover:bg-[#7EF20C] transition-colors cursor-pointer"
                >
                  <AppIcon name="ui.reset" size={14} />
                  <span>{copy.resetFilters}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {filteredAlbums.map((album) => (
                  <SoundtrackCard
                    key={album.id}
                    album={album}
                    language={language}
                    associatedMedia={mediaById.get(album.mediaId)}
                    isActiveAlbum={currentAlbum?.id === album.id && Boolean(currentTrack)}
                    isAudioPlaying={isAudioPlaying}
                    onOpenAlbum={onSelectAlbum}
                    onPlayAlbum={(a) => {
                      const playable = a.tracks.find((t) => t.isPlayable) ?? a.tracks[0];
                      if (playable) onPlayTrack(a, playable);
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* Editorial Exclusive Album Showcase */}
            <ExclusiveAlbumShowcase
              albums={featuredAlbums.length > 0 ? featuredAlbums : FENZO_SOUNDTRACKS}
              catalog={catalog}
              language={language}
              currentTrack={currentTrack}
              isAudioPlaying={isAudioPlaying}
              onOpenAlbum={onSelectAlbum}
              onPlayTrack={onPlayTrack}
            />

            {/* Featured Soundtracks Grid */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5]">
                    {copy.featuredHeading}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#555E58] dark:text-[#92999A]">{copy.featuredSubtitle}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-semibold text-[#555E58] dark:text-[#92999A]">
                  <AppIcon name="media.disc" size={14} className="text-[#2D6200] dark:text-[#70E000]" />
                  {featuredAlbums.length} {copy.albumsCountLabel}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {featuredAlbums.map((album) => (
                  <SoundtrackCard
                    key={album.id}
                    album={album}
                    language={language}
                    associatedMedia={mediaById.get(album.mediaId)}
                    isActiveAlbum={currentAlbum?.id === album.id && Boolean(currentTrack)}
                    isAudioPlaying={isAudioPlaying}
                    onOpenAlbum={onSelectAlbum}
                    onPlayAlbum={(a) => {
                      const playable = a.tracks.find((t) => t.isPlayable) ?? a.tracks[0];
                      if (playable) onPlayTrack(a, playable);
                    }}
                  />
                ))}
              </div>
            </section>

            {/* Popular, Recently Added, TV Scores, Legendary Film Scores, & Mood Explorer */}
            <SoundtracksDiscoverySections
              albums={FENZO_SOUNDTRACKS}
              catalog={catalog}
              language={language}
              currentAlbum={currentAlbum}
              currentTrack={currentTrack}
              isAudioPlaying={isAudioPlaying}
              onOpenAlbum={onSelectAlbum}
              onPlayTrack={onPlayTrack}
            />

            {/* Composer Spotlight */}
            <ComposerSpotlightSection
              albums={FENZO_SOUNDTRACKS}
              language={language}
              onFilterByComposer={handleFilterByComposer}
              onOpenComposerProfile={onOpenComposerProfile}
            />
          </>
        )}
      </div>
    </div>
  );
};
