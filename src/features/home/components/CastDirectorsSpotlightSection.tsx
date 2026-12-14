import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, User } from 'lucide-react';
import { isRtlLanguage, Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { castService } from '../../cast/services/castService';
import { Person } from '../../cast/models/castModel';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';
import { HomeSectionHeader } from './HomeSectionHeader';

interface CastDirectorsSpotlightSectionProps {
  language: Language;
  catalog: MediaItem[];
  watchlist: string[];
  onOpenPersonProfile?: (personId: string) => void;
  onOpenCastExplorer?: () => void;
  onOpenDetails: (item: MediaItem) => void;
}

export const CastDirectorsSpotlightSection: React.FC<CastDirectorsSpotlightSectionProps> = ({
  language,
  catalog,
  watchlist,
  onOpenPersonProfile,
  onOpenCastExplorer,
  onOpenDetails,
}) => {
  const copy = HOME_REDESIGN_COPY[language];
  const isRtl = isRtlLanguage(language);
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;

  const spotlightPeople = useMemo<Person[]>(() => {
    const sections = castService.getExploreSections({
      watchlist,
      watchHistoryIds: [],
      favoritePersonIds: [],
    });

    const combined: Person[] = [];
    const seen = new Set<string>();
    const addPerson = (p: Person) => {
      if (seen.has(p.id) || p.filmography.length === 0) return;
      seen.add(p.id);
      combined.push(p);
    };

    // Interleave acclaimed directors & featured actors for balanced discovery
    const actors = [...sections.featuredActors, ...sections.popularActors];
    const directors = sections.famousDirectors;
    const maxLen = Math.max(actors.length, directors.length);

    for (let i = 0; i < maxLen && combined.length < 6; i++) {
      if (actors[i]) addPerson(actors[i]);
      if (combined.length >= 6) break;
      if (directors[i]) addPerson(directors[i]);
    }

    return combined;
  }, [watchlist]);

  if (spotlightPeople.length === 0) return null;

  const roleLabels: Record<string, string> =
    language === 'fa'
      ? { Acting: 'بازیگر', Directing: 'کارگردان', Writing: 'نویسنده', Producing: 'تهیه‌کننده', Composing: 'آهنگساز' }
      : language === 'ar'
      ? { Acting: 'تمثيل', Directing: 'إخراج', Writing: 'تأليف', Producing: 'إنتاج', Composing: 'موسيقى' }
      : { Acting: 'Actor', Directing: 'Director', Writing: 'Writer', Producing: 'Producer', Composing: 'Composer' };

  return (
    <section
      id="section-cast-spotlight"
      aria-labelledby="home-cast-heading"
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 scroll-mt-24"
    >
      <HomeSectionHeader
        id="home-cast-heading"
        indexLabel="13"
        title={copy.castTitle}
        subtitle={copy.castSubtitle}
        actionSlot={
          onOpenCastExplorer && (
            <button
              type="button"
              onClick={onOpenCastExplorer}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] border border-black/10 dark:border-white/14 bg-white/80 dark:bg-[#181C1E] px-3.5 text-xs font-bold text-[#101114] dark:text-[#F5F7F5] hover:border-[#70E000]/60 hover:text-[#4FAD00] dark:hover:text-[#70E000] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{copy.castExploreAll}</span>
              <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {spotlightPeople.map((person) => {
          const personName = tText(person.name, language);
          const deptLabel = roleLabels[person.knownForDepartment] ?? person.knownForDepartment;
          const uniqueWorks = Array.from(
            new Map(person.filmography.map((f) => [f.movieId, f])).values()
          );
          const topWorks = uniqueWorks.slice(0, 2);

          return (
            <article
              key={person.id}
              className="fenzo-home-card fenzo-home-surface group flex items-center gap-4 rounded-[20px] p-4 text-start"
            >
              <button
                type="button"
                onClick={() => onOpenPersonProfile?.(person.id)}
                className="relative h-28 w-22 sm:h-32 sm:w-24 shrink-0 overflow-hidden rounded-[14px] bg-[#0B0D0E] cursor-pointer"
              >
                {person.profileImage ? (
                  <MediaImage
                    src={person.profileImage}
                    alt={personName}
                    loading="lazy"
                    className="h-full w-full [&_img]:object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#181C1E] text-[#92999A]">
                    <User className="h-7 w-7 opacity-45" aria-hidden="true" />
                  </div>
                )}
              </button>

              <div className="min-w-0 flex-1 space-y-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#4FAD00] dark:text-[#70E000]">
                    <span>{deptLabel}</span>
                    <span aria-hidden="true" className="text-black/25 dark:text-white/25">·</span>
                    <span className="font-mono-tabular text-[#52555E] dark:text-[#92999A]">
                      {uniqueWorks.length} {copy.worksUnit}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenPersonProfile?.(person.id)}
                    className="mt-0.5 block w-full text-start text-base font-black text-[#101114] dark:text-[#F5F7F5] hover:text-[#4FAD00] dark:hover:text-[#70E000] transition-colors truncate cursor-pointer"
                  >
                    {personName}
                  </button>
                </div>

                {/* Real Related Catalog Works Links */}
                {topWorks.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#52555E] dark:text-[#92999A]">
                    {topWorks.map((work, wIdx) => {
                      const matchedMedia = catalog.find((m) => m.id === work.movieId);
                      return (
                        <React.Fragment key={work.movieId}>
                          {wIdx > 0 && <span aria-hidden="true">·</span>}
                          <button
                            type="button"
                            onClick={() => matchedMedia && onOpenDetails(matchedMedia)}
                            className="truncate max-w-[140px] hover:text-[#101114] dark:hover:text-[#F5F7F5] underline-offset-2 hover:underline cursor-pointer"
                          >
                            {tText(work.title, language)}
                          </button>
                        </React.Fragment>
                      );
                    })}
                  </div>
                )}

                {onOpenPersonProfile && (
                  <button
                    type="button"
                    onClick={() => onOpenPersonProfile(person.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#4FAD00] dark:text-[#70E000] hover:underline cursor-pointer"
                  >
                    <span>{copy.viewProfile}</span>
                    <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
