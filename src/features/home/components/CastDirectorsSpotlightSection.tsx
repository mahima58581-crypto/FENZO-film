import React, { useMemo } from 'react';
import { AppIcon, FenzoIconName } from '../../../components/icons';
import { isRtlLanguage, Language, MediaItem, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { castService } from '../../cast/services/castService';
import { Person } from '../../cast/models/castModel';
import { HOME_REDESIGN_COPY } from '../utils/homeCopy';
import { EditorialCarouselSection } from './EditorialCarouselSection';

interface CastDirectorsSpotlightSectionProps {
  language: Language;
  catalog: MediaItem[];
  watchlist: string[];
  indexLabel?: string;
  totalSectionsLabel?: string;
  showChapterDivider?: boolean;
  onOpenPersonProfile?: (personId: string) => void;
  onOpenCastExplorer?: () => void;
  onOpenDetails: (item: MediaItem) => void;
}

export const CastDirectorsSpotlightSection: React.FC<CastDirectorsSpotlightSectionProps> = ({
  language,
  catalog,
  watchlist,
  indexLabel = '13',
  totalSectionsLabel,
  showChapterDivider = false,
  onOpenPersonProfile,
  onOpenCastExplorer,
  onOpenDetails,
}) => {
  const copy = HOME_REDESIGN_COPY[language];
  const isRtl = isRtlLanguage(language);
  const directionalArrowName: FenzoIconName = isRtl ? 'ui.back' : 'ui.forward';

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

    const actors = [...sections.featuredActors, ...sections.popularActors];
    const directors = sections.famousDirectors;
    const maxLen = Math.max(actors.length, directors.length);

    for (let i = 0; i < maxLen && combined.length < 8; i++) {
      if (actors[i]) addPerson(actors[i]);
      if (combined.length >= 8) break;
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
    <EditorialCarouselSection
      id="section-cast-spotlight"
      indexLabel={indexLabel}
      totalSectionsLabel={totalSectionsLabel}
      showChapterDivider={showChapterDivider}
      showSignature={false}
      tone="cast"
      title={copy.castTitle}
      count={0}
      items={spotlightPeople}
      language={language}
      loop={false}
      visibleCards={{ base: 1, sm: 2, md: 2, lg: 3, xl: 3, xxl: 4, xxxl: 5 }}
      speed={1}
      actionLabel={onOpenCastExplorer ? copy.castExploreAll : undefined}
      onActionClick={onOpenCastExplorer}
      getItemKey={(person) => `cast-${person.id}`}
      getItemImageUrl={(person) => person.profileImage || undefined}
      onItemActivate={(person) => onOpenPersonProfile?.(person.id)}
      renderItem={(person) => {
        const personName = tText(person.name, language);
        const deptLabel = roleLabels[person.knownForDepartment] ?? person.knownForDepartment;
        const uniqueWorks = Array.from(
          new Map(person.filmography.map((f) => [f.movieId, f])).values()
        );
        const topWorks = uniqueWorks.slice(0, 2);

        return (
          <article className="fenzo-home-card fenzo-home-surface group flex items-center gap-3.5 rounded-[18px] p-3.5 text-start">
            <button
              type="button"
              onClick={() => onOpenPersonProfile?.(person.id)}
              className="relative h-24 w-18 sm:h-26 sm:w-20 shrink-0 overflow-hidden rounded-[12px] bg-[#F4F6F5] dark:bg-[#0B0D0E] cursor-pointer"
            >
              {person.profileImage ? (
                <MediaImage
                  src={person.profileImage}
                  alt={personName}
                  contentId={`person:${person.id}`}
                  titleFallback={personName}
                  loading="lazy"
                  objectPosition="top"
                  sizes="96px"
                  className="h-full w-full"
                  imgClassName="transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-white dark:bg-[#181C1E] text-[#555E58] dark:text-[#92999A]">
                  <AppIcon name="nav.profile" size={28} className="opacity-45" />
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
                          className="truncate max-w-[130px] hover:text-[#101114] dark:hover:text-[#F5F7F5] underline-offset-2 hover:underline cursor-pointer"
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
                  <AppIcon name={directionalArrowName} size={14} />
                </button>
              )}
            </div>
          </article>
        );
      }}
    />
  );
};
