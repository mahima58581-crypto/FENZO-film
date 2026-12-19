import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon, FenzoIconName } from '../../../components/icons';
import { Language, isRtlLanguage, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { VERIFIED_PEOPLE_DB } from '../../cast/data/peopleDatabase';
import { SoundTrackAlbum } from '../models/soundtrackModel';
import { SOUNDTRACKS_COPY } from '../utils/soundtrackCopy';

interface ComposerSpotlightSectionProps {
  albums: SoundTrackAlbum[];
  language: Language;
  onFilterByComposer: (composerName: string) => void;
  onOpenComposerProfile?: (personId: string) => void;
}

interface ComposerEntry {
  personId: string;
  name: string;
  bio: string;
  portrait: string;
  nationality?: string;
  albums: SoundTrackAlbum[];
}

export const ComposerSpotlightSection: React.FC<ComposerSpotlightSectionProps> = ({
  albums,
  language,
  onFilterByComposer,
  onOpenComposerProfile,
}) => {
  const copy = SOUNDTRACKS_COPY[language];
  const prefersReduced = useReducedMotion();
  const isRtl = isRtlLanguage(language);
  const directionalArrow: FenzoIconName = isRtl ? 'ui.back' : 'ui.forward';

  const composers = useMemo<ComposerEntry[]>(() => {
    const dbComposers = Object.values(VERIFIED_PEOPLE_DB).filter(
      (p) => p.knownForDepartment === 'Composing'
    );

    return dbComposers
      .map((person) => {
        const personNameEn = person.name.en.toLowerCase();
        const matchingAlbums = albums.filter((album) => {
          const compEn = album.composer.en.toLowerCase();
          return (
            compEn.includes(personNameEn) ||
            Boolean(person.knownForMovieIds?.includes(album.mediaId))
          );
        });

        return {
          personId: person.id,
          name: tText(person.name, language),
          bio: tText(person.careerSummary, language) || tText(person.biography, language),
          portrait: person.profileImage,
          nationality: person.nationality ? tText(person.nationality, language) : undefined,
          albums: matchingAlbums,
        };
      })
      .filter((entry) => entry.albums.length > 0);
  }, [albums, language]);

  if (composers.length === 0) return null;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5]">
            {copy.composerHeading}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#555E58] dark:text-[#92999A]">{copy.composerSubtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {composers.map((composer, idx) => (
          <motion.div
            key={composer.personId}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.34, delay: idx * 0.04 }}
            className="fenzo-st-surface flex flex-col justify-between gap-4 rounded-[18px] p-5 transition-colors hover:border-[#70E000]/40"
          >
            <div className="space-y-4">
              {/* Portrait + Identity Header */}
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[13px] border border-[#70E000]/35 bg-[#F4F6F5] dark:bg-[#0B0D0E]">
                  <MediaImage
                    src={composer.portrait}
                    alt={composer.name}
                    contentId={`composer:${composer.personId}`}
                    titleFallback={composer.name}
                    loading="lazy"
                    objectPosition="top"
                    className="h-full w-full"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-extrabold text-[#141815] dark:text-[#F5F7F5] truncate">
                    {composer.name}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#555E58] dark:text-[#92999A]">
                    {composer.nationality && <span>{composer.nationality}</span>}
                    {composer.nationality && <span aria-hidden="true">·</span>}
                    <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-[#2D6200] dark:text-[#70E000]">
                      <AppIcon name="media.disc" size={12} />
                      {composer.albums.length} {copy.albumsCountLabel}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#555E58] dark:text-[#92999A] leading-relaxed line-clamp-3">
                {composer.bio}
              </p>

              {/* Famous Works Connected to Actual Albums */}
              <div className="space-y-1">
                <p className="text-[11px] font-bold text-[#141815] dark:text-[#F5F7F5]">{copy.famousWorksLabel}</p>
                <p className="text-xs text-[#555E58] dark:text-[#92999A] line-clamp-1">
                  {composer.albums.map((a) => tText(a.title, language)).join(' · ')}
                </p>
              </div>
            </div>

            {/* Dual Actions: Filter Soundtracks or Open Dedicated Composer Profile */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#111412]/[0.08] dark:border-white/[0.08]">
              <button
                type="button"
                onClick={() => onFilterByComposer(tText(composer.albums[0].composer, language))}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#111412]/12 dark:border-white/12 bg-[#F4F6F5] dark:bg-[#111416] px-3.5 py-2 text-xs font-bold text-[#141815] dark:text-[#F5F7F5] hover:border-[#70E000]/45 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
              >
                <AppIcon name="ui.filterFunnel" size={14} tone="active" />
                <span>{copy.filterByComposer}</span>
              </button>

              {onOpenComposerProfile && (
                <button
                  type="button"
                  onClick={() => onOpenComposerProfile(composer.personId)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2D6200] dark:text-[#70E000] hover:underline cursor-pointer"
                >
                  <span>{copy.viewComposerProfile}</span>
                  <AppIcon name={directionalArrow} size={14} />
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
