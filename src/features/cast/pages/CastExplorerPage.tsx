import React, { useMemo, useState } from 'react';
import { Language } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { CATALOG } from '../../../data/catalog';
import { ScrollReveal } from '../../../components/ScrollReveal';
import { CastSkeleton } from '../../../components/Skeleton';
import { CastExplorerSections, PersonDepartment } from '../models/castModel';
import { castService } from '../services/castService';
import { CAST_EXPLORER_COPY } from '../utils/castCopy';
import { PersonCard } from '../components/PersonCard';
import { PersonSearchBar } from '../components/PersonSearchBar';
import { CastSectionRow } from '../components/CastSectionRow';

interface CastExplorerPageProps {
  language: Language;
  sections: CastExplorerSections;
  favoritePersonIds: string[];
  isLoading?: boolean;
  onSelectPerson: (personId: string) => void;
  onToggleFavoritePerson: (personId: string) => void;
}

export const CastExplorerPage: React.FC<CastExplorerPageProps> = ({
  language,
  sections,
  favoritePersonIds,
  isLoading = false,
  onSelectPerson,
  onToggleFavoritePerson,
}) => {
  const copy = CAST_EXPLORER_COPY[language];
  const [query, setQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<PersonDepartment | 'all'>('all');

  const allPeopleCount = useMemo(() => castService.getAllPeople().length, []);
  const isFiltering = query.trim().length > 0 || departmentFilter !== 'all';

  const filteredResults = useMemo(() => {
    if (!isFiltering) return [];
    return castService.searchPeople(query, departmentFilter);
  }, [isFiltering, query, departmentFilter]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#101213] pt-20 pb-24 md:pb-16">
        <CastSkeleton mode="explorer" count={5} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#101213] text-[#101114] dark:text-[#F5F7F5] pb-24 md:pb-16 fenzo-loaded-reveal">
      {/* Editorial Cast Explorer Hero & Search Header */}
      <section className="relative overflow-hidden border-b border-[#191A1F]/10 dark:border-white/[0.08] bg-gradient-to-b from-[#191D1F] via-[#101213] to-[#101213] text-[#141815] dark:text-[#F5F7F5]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -end-20 h-96 w-96 rounded-full bg-[#70E000]/10 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/40 to-transparent"
        />

        <div className="relative fenzo-shell pt-24 sm:pt-28 pb-10 sm:pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#2D6200] dark:text-[#70E000]">
                <AppIcon name="media.trailer" size="xs" />
                <span>{copy.heroEyebrow}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight leading-[1.14] text-[#141815] dark:text-[#F5F7F5]">
                {copy.heroHeading}
              </h1>
              <p className="max-w-2xl text-sm sm:text-base text-[#555E58] dark:text-[#92999A] leading-relaxed">
                {copy.heroDescription}
              </p>
            </div>

            {/* Clean Editorial Metrics (Unboxed, Tabular Numerals) */}
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-6 sm:gap-8 text-start lg:text-end">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular text-[#141815] dark:text-[#F5F7F5]">
                  {allPeopleCount}
                </div>
                <div className="text-xs text-[#555E58] dark:text-[#92999A] flex items-center gap-1.5 lg:justify-end">
                  <AppIcon name="nav.watchParty" size={14} className="text-[#2D6200] dark:text-[#70E000]" />
                  <span>{copy.stats.artistsCount}</span>
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold font-mono-tabular text-[#141815] dark:text-[#F5F7F5]">
                  {CATALOG.length}
                </div>
                <div className="text-xs text-[#555E58] dark:text-[#92999A] flex items-center gap-1.5 lg:justify-end">
                  <AppIcon name="nav.movies" size={14} className="text-[#2D6200] dark:text-[#70E000]" />
                  <span>{copy.stats.filmsAndSeries}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <PersonSearchBar
              language={language}
              query={query}
              departmentFilter={departmentFilter}
              onQueryChange={setQuery}
              onDepartmentChange={setDepartmentFilter}
              onSelectPerson={onSelectPerson}
            />
          </div>
        </div>
      </section>

      {/* Main Content Area: Either Filtered Search Results OR Curated Discovery Sections */}
      <div className="fenzo-shell pt-10 space-y-12 sm:space-y-14">
        {isFiltering ? (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="h-5 w-1 rounded-full bg-[#70E000]" aria-hidden="true" />
                <h2 className="text-lg sm:text-xl font-bold text-[#101114] dark:text-[#F5F7F5]">
                  {departmentFilter !== 'all'
                    ? copy.departments[departmentFilter]
                    : copy.brandTitle}{' '}
                  <span className="font-mono-tabular text-sm font-medium text-[#555E58] dark:text-[#92999A]">
                    ({filteredResults.length})
                  </span>
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setDepartmentFilter('all');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52555E] dark:text-[#92999A] hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
              >
                <AppIcon name="ui.reset" size={14} />
                <span>{copy.resetFilters}</span>
              </button>
            </div>

            {filteredResults.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
                {filteredResults.map((person) => (
                  <PersonCard
                    key={person.id}
                    person={person}
                    language={language}
                    fluid
                    isFavorite={favoritePersonIds.includes(person.id)}
                    onSelectPerson={onSelectPerson}
                    onToggleFavorite={onToggleFavoritePerson}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl bg-white dark:bg-[#191D1F] border border-[#191A1F]/12 dark:border-white/[0.08] p-10 text-center max-w-lg mx-auto">
                <h3 className="text-lg font-bold text-[#101114] dark:text-[#F5F7F5]">
                  {copy.noResultsTitle}
                </h3>
                <p className="mt-2 text-sm text-[#52555E] dark:text-[#92999A]">
                  {copy.noResultsDescription}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setDepartmentFilter('all');
                  }}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#70E000] px-5 py-2.5 text-xs sm:text-sm font-bold text-[#101213] hover:brightness-105 transition-all cursor-pointer"
                >
                  <AppIcon name="ui.reset" size="xs" />
                  <span>{copy.resetFilters}</span>
                </button>
              </div>
            )}
          </section>
        ) : (
          <>
            <ScrollReveal distance="sm">
              <CastSectionRow
                id="cast-featured-actors"
                title={copy.sections.featuredActors.title}
                subtitle={copy.sections.featuredActors.subtitle}
                people={sections.featuredActors}
                language={language}
                favoritePersonIds={favoritePersonIds}
                onSelectPerson={onSelectPerson}
                onToggleFavorite={onToggleFavoritePerson}
              />
            </ScrollReveal>

            <ScrollReveal distance="sm">
              <CastSectionRow
                id="cast-popular-actors"
                title={copy.sections.popularActors.title}
                subtitle={copy.sections.popularActors.subtitle}
                people={sections.popularActors}
                language={language}
                favoritePersonIds={favoritePersonIds}
                onSelectPerson={onSelectPerson}
                onToggleFavorite={onToggleFavoritePerson}
              />
            </ScrollReveal>

            <ScrollReveal distance="sm">
              <CastSectionRow
                id="cast-famous-directors"
                title={copy.sections.famousDirectors.title}
                subtitle={copy.sections.famousDirectors.subtitle}
                people={sections.famousDirectors}
                language={language}
                favoritePersonIds={favoritePersonIds}
                onSelectPerson={onSelectPerson}
                onToggleFavorite={onToggleFavoritePerson}
              />
            </ScrollReveal>

            <ScrollReveal distance="sm">
              <CastSectionRow
                id="cast-trending-people"
                title={copy.sections.trendingPeople.title}
                subtitle={copy.sections.trendingPeople.subtitle}
                people={sections.trendingPeople}
                language={language}
                favoritePersonIds={favoritePersonIds}
                onSelectPerson={onSelectPerson}
                onToggleFavorite={onToggleFavoritePerson}
              />
            </ScrollReveal>

            <ScrollReveal distance="sm">
              <CastSectionRow
                id="cast-recently-added"
                title={copy.sections.recentlyAdded.title}
                subtitle={copy.sections.recentlyAdded.subtitle}
                people={sections.recentlyAdded}
                language={language}
                favoritePersonIds={favoritePersonIds}
                onSelectPerson={onSelectPerson}
                onToggleFavorite={onToggleFavoritePerson}
              />
            </ScrollReveal>

            <ScrollReveal distance="sm">
              <CastSectionRow
                id="cast-most-recognized"
                title={copy.sections.mostRecognizedArtists.title}
                subtitle={copy.sections.mostRecognizedArtists.subtitle}
                people={sections.mostRecognizedArtists}
                language={language}
                favoritePersonIds={favoritePersonIds}
                onSelectPerson={onSelectPerson}
                onToggleFavorite={onToggleFavoritePerson}
              />
            </ScrollReveal>

            <ScrollReveal distance="sm">
              <CastSectionRow
                id="cast-recommended-for-you"
                title={copy.sections.recommendedForYou.title}
                subtitle={copy.sections.recommendedForYou.subtitle}
                people={sections.recommendedForYou}
                language={language}
                favoritePersonIds={favoritePersonIds}
                onSelectPerson={onSelectPerson}
                onToggleFavorite={onToggleFavoritePerson}
              />
            </ScrollReveal>
          </>
        )}
      </div>
    </div>
  );
};
