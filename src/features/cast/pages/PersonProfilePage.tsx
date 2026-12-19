import React, { useEffect, useMemo, useState } from 'react';
import { isRtlLanguage, Language, MediaItem, tText } from '../../../types/streaming';
import { CATALOG } from '../../../data/catalog';
import { MediaImage } from '../../../components/MediaImage';
import { AppIcon, FenzoIconName } from '../../../components/icons';
import { ScrollReveal } from '../../../components/ScrollReveal';
import { MagneticButton } from '../../../components/ui/MagneticButton';
import { castService } from '../services/castService';
import { CAST_EXPLORER_COPY, getDepartmentLabel } from '../utils/castCopy';
import { PersonPortrait } from '../components/PersonPortrait';
import { KnownForShowcase } from '../components/KnownForShowcase';
import { CompleteFilmography } from '../components/CompleteFilmography';
import { AwardsShowcase } from '../components/AwardsShowcase';
import { CastSectionRow } from '../components/CastSectionRow';

interface PersonProfilePageProps {
  personId: string;
  language: Language;
  favoritePersonIds: string[];
  followedPersonIds: string[];
  onBack: () => void;
  onOpenCastExplorer: () => void;
  onSelectPerson: (personId: string) => void;
  onOpenDetails: (item: MediaItem) => void;
  onToggleFavoritePerson: (personId: string) => void;
  onToggleFollowPerson: (personId: string) => void;
  onShowToast?: (message: string) => void;
}

export const PersonProfilePage: React.FC<PersonProfilePageProps> = ({
  personId,
  language,
  favoritePersonIds,
  followedPersonIds,
  onBack,
  onOpenCastExplorer,
  onSelectPerson,
  onOpenDetails,
  onToggleFavoritePerson,
  onToggleFollowPerson,
  onShowToast,
}) => {
  const copy = CAST_EXPLORER_COPY[language];
  const isRtl = isRtlLanguage(language);
  const [parallaxOffset, setParallaxOffset] = useState(0);

  const person = useMemo(() => castService.getPersonById(personId), [personId]);
  const knownFor = useMemo(
    () => (person ? castService.getKnownForCredits(person) : []),
    [person]
  );
  const latestAdditions = useMemo(
    () => (person ? castService.getLatestAdditionsForPerson(person) : []),
    [person]
  );
  const relatedPeople = useMemo(
    () => (person ? castService.getRelatedPeople(person.id, 8) : []),
    [person]
  );

  // Subtle GPU parallax on hero backdrop (respecting reduced motion)
  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        setParallaxOffset(Math.min(72, window.scrollY * 0.14));
        rafId = 0;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [personId]);

  if (!person) {
    return (
      <div className="min-h-[75vh] bg-[#F5F5F7] dark:bg-[#101213] flex items-center justify-center px-4 py-24">
        <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#191D1F] border border-[#191A1F]/12 dark:border-white/[0.08] p-8 text-center">
          <h1 className="text-xl font-bold text-[#101114] dark:text-[#F5F7F5]">
            {copy.profile.notFoundTitle}
          </h1>
          <p className="mt-2 text-sm text-[#52555E] dark:text-[#92999A]">
            {copy.profile.notFoundBody}
          </p>
          <button
            type="button"
            onClick={onOpenCastExplorer}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#70E000] px-5 py-2.5 text-sm font-bold text-[#101213] cursor-pointer"
          >
            <AppIcon name="media.trailer" size="xs" />
            <span>{copy.backToCastExplorer}</span>
          </button>
        </div>
      </div>
    );
  }

  const displayName = tText(person.name, language);
  const worksCount = castService.getUniqueWorksCount(person);
  const departments = castService.getPersonDepartments(person);
  const isFavorite = favoritePersonIds.includes(person.id);
  const isFollowing = followedPersonIds.includes(person.id);

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${displayName} — FENZO`,
          text: person.biography ? tText(person.biography, language) : displayName,
          url: shareUrl,
        });
        return;
      }
    } catch {
      // Fallback to clipboard
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      onShowToast?.(copy.profile.shareSuccess);
    } catch {
      onShowToast?.(copy.profile.shareSuccess);
    }
  };

  const personalInfoRows = [
    person.birthDate
      ? {
          iconName: 'nav.calendar' as FenzoIconName,
          label: copy.profile.bornLabel,
          value: person.birthDate,
          mono: true,
        }
      : null,
    person.birthPlace
      ? {
          iconName: 'ui.location' as FenzoIconName,
          label: copy.profile.birthPlaceLabel,
          value: tText(person.birthPlace, language),
        }
      : null,
    person.nationality
      ? {
          iconName: 'ui.globeAlt' as FenzoIconName,
          label: copy.profile.nationalityLabel,
          value: tText(person.nationality, language),
        }
      : null,
    person.alternateNames && person.alternateNames.length > 0
      ? {
          iconName: 'ui.ai' as FenzoIconName,
          label: copy.profile.alternateNamesLabel,
          value: person.alternateNames.join(' · '),
        }
      : null,
  ].filter(Boolean) as {
    iconName: FenzoIconName;
    label: string;
    value: string;
    mono?: boolean;
  }[];

  return (
    <article className="min-h-screen bg-[#F5F5F7] dark:bg-[#101213] text-[#101114] dark:text-[#F5F7F5] pb-24 md:pb-16 fenzo-loaded-reveal">
      {/* 1. EDITORIAL CINEMATIC HERO SECTION */}
      <header className="relative overflow-hidden bg-[#F4F6F5] dark:bg-[#101213] text-[#141815] dark:text-[#F5F7F5] border-b border-[#111412]/[0.08] dark:border-white/[0.08]">
        {/* Atmospheric Parallax Backdrop */}
        {person.heroBackdrop && (
          <div
            aria-hidden="true"
            style={{ transform: `translate3d(0, ${parallaxOffset}px, 0) scale(1.06)` }}
            className="pointer-events-none absolute inset-0 opacity-28 transition-transform duration-150 ease-out"
          >
            <MediaImage
              src={person.heroBackdrop}
              alt=""
              ariaHidden
              contentId={`person:${person.id}`}
              loading="eager"
              fetchPriority="high"
              className="h-full w-full"
            />
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101213] via-[#101213]/82 to-[#101213]/65"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101213] via-[#101213]/75 to-transparent rtl:bg-gradient-to-l"
        />

        <div className="relative fenzo-shell pt-24 sm:pt-28 pb-10 sm:pb-14">
          {/* Top Breadcrumb Navigation */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#191D1F] px-3.5 py-2 font-semibold text-[#141815] dark:text-[#F5F7F5] border border-[#111412]/10 dark:border-white/10 hover:border-[#70E000] hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
              >
                <AppIcon name={isRtl ? 'ui.forward' : 'ui.back'} size="xs" />
                <span>{copy.backLabel}</span>
              </button>
              <span aria-hidden="true" className="text-[#555E58] dark:text-[#92999A]">
                /
              </span>
              <button
                type="button"
                onClick={onOpenCastExplorer}
                className="font-semibold text-[#555E58] dark:text-[#92999A] hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
              >
                {copy.backToCastExplorer}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* High-Resolution Portrait with Image Reveal */}
            <div className="lg:col-span-4 flex justify-center lg:justify-start">
              <div className="relative w-56 sm:w-64 lg:w-full max-w-[310px] aspect-[3/4] overflow-hidden rounded-3xl bg-white dark:bg-[#191D1F] border border-[#111412]/15 dark:border-white/15 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]">
                <PersonPortrait
                  src={person.profileImage}
                  alt={displayName}
                  nameFallback={displayName}
                  loading="eager"
                  className="h-full w-full"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/70 to-transparent"
                />
              </div>
            </div>

            {/* Artist Identity & Actions */}
            <div className="lg:col-span-8 space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2D6200] dark:text-[#70E000]">
                  {departments.map((d) => getDepartmentLabel(d, language)).join(' · ')}
                </p>

                <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#141815] dark:text-[#F5F7F5] leading-[1.1]">
                  {displayName}
                </h1>

                {person.originalName && person.originalName !== displayName && (
                  <p className="mt-1.5 text-sm sm:text-base font-medium text-[#555E58] dark:text-[#92999A]">
                    {person.originalName}
                  </p>
                )}
              </div>

              {/* Clean Unboxed Metadata Strip */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-[#555E58] dark:text-[#92999A]">
                {person.nationality && (
                  <span>{tText(person.nationality, language)}</span>
                )}
                {person.nationality && person.birthDate && <span aria-hidden="true">·</span>}
                {person.birthDate && (
                  <span className="font-mono-tabular">{person.birthDate}</span>
                )}
                {person.birthPlace && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{tText(person.birthPlace, language)}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular font-semibold text-[#141815] dark:text-[#F5F7F5]">
                  {worksCount} {worksCount === 1 ? copy.singleWorkSuffix : copy.worksCountSuffix}
                </span>
              </div>

              {/* Concise Editorial Bio */}
              <p className="max-w-3xl text-sm sm:text-base text-[#141815]/88 dark:text-[#F5F7F5]/88 leading-relaxed">
                {person.biography ? tText(person.biography, language) : copy.profile.noBiographyNote}
              </p>

              {/* Interactive Controls */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <MagneticButton
                  variant="custom"
                  magneticStrength="strong"
                  onClick={() => onToggleFavoritePerson(person.id)}
                  className={`min-h-[46px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
                    isFavorite
                      ? 'bg-[#70E000] text-[#101213] shadow-[0_12px_28px_-10px_rgba(112,224,0,0.75)]'
                      : 'bg-[#70E000] text-[#101213] hover:brightness-105'
                  }`}
                >
                  <AppIcon
                    name="media.like"
                    size="xs"
                    filled={isFavorite}
                    stateMotion="favorite"
                  />
                  <span>{isFavorite ? copy.profile.favorited : copy.profile.addToFavorites}</span>
                </MagneticButton>

                <MagneticButton
                  variant="custom"
                  magneticStrength="subtle"
                  onClick={() => onToggleFollowPerson(person.id)}
                  className={`min-h-[46px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 border transition-all cursor-pointer ${
                    isFollowing
                      ? 'bg-[#ECEFED] dark:bg-[#202426] text-[#2D6200] dark:text-[#70E000] border-[#70E000]/60'
                      : 'bg-white dark:bg-[#191D1F] text-[#141815] dark:text-[#F5F7F5] border-[#111412]/15 dark:border-white/15 hover:border-[#70E000]/55'
                  }`}
                >
                  {isFollowing ? (
                    <AppIcon name="media.watchlistAdded" size="xs" className="text-[#2D6200] dark:text-[#70E000]" />
                  ) : (
                    <AppIcon name="media.watchlistAdd" size="xs" />
                  )}
                  <span>{isFollowing ? copy.profile.following : copy.profile.followArtist}</span>
                </MagneticButton>

                <MagneticButton
                  variant="custom"
                  magneticStrength="subtle"
                  onClick={() => void handleShare()}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 bg-white dark:bg-[#191D1F] text-[#141815] dark:text-[#F5F7F5] border border-[#111412]/15 dark:border-white/15 hover:border-[#70E000]/55 transition-all cursor-pointer"
                >
                  <AppIcon name="media.share" size="xs" />
                  <span>{copy.profile.shareProfile}</span>
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* BODY CONTENT SECTIONS */}
      <div className="fenzo-shell pt-10 sm:pt-12 space-y-14">
        {/* 2. BIOGRAPHY, CAREER SUMMARY & PERSONAL DETAILS */}
        <ScrollReveal distance="sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#191D1F] border border-[#191A1F]/12 dark:border-white/[0.08] p-6 sm:p-8 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-[#101114] dark:text-[#F5F7F5]">
                  {copy.profile.biographyTitle}
                </h2>
                <p className="mt-2.5 text-sm sm:text-base text-[#191A1F]/85 dark:text-[#92999A] leading-relaxed">
                  {person.biography
                    ? tText(person.biography, language)
                    : copy.profile.noBiographyNote}
                </p>
              </div>

              {person.careerSummary && (
                <div className="pt-4 border-t border-[#191A1F]/10 dark:border-white/[0.08]">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#2D6200] dark:text-[#70E000]">
                    {copy.profile.careerSummaryTitle}
                  </h3>
                  <p className="mt-2 text-sm text-[#191A1F]/85 dark:text-[#F5F7F5]/85 leading-relaxed">
                    {tText(person.careerSummary, language)}
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#191D1F] border border-[#191A1F]/12 dark:border-white/[0.08] p-6 sm:p-8 space-y-5">
              <h2 className="text-lg font-bold text-[#101114] dark:text-[#F5F7F5]">
                {copy.profile.personalInfoTitle}
              </h2>

              <dl className="space-y-3.5 text-sm">
                <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#191A1F]/8 dark:border-white/[0.06]">
                  <dt className="text-[#52555E] dark:text-[#92999A] flex items-center gap-2 shrink-0">
                    <AppIcon name="nav.movies" size="xs" className="text-[#2D6200] dark:text-[#70E000]" />
                    <span>{copy.profile.rolesLabel}</span>
                  </dt>
                  <dd className="font-semibold text-end text-[#101114] dark:text-[#F5F7F5]">
                    {departments.map((d) => getDepartmentLabel(d, language)).join(' · ')}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#191A1F]/8 dark:border-white/[0.06]">
                  <dt className="text-[#52555E] dark:text-[#92999A] flex items-center gap-2 shrink-0">
                    <AppIcon name="media.trailer" size="xs" className="text-[#2D6200] dark:text-[#70E000]" />
                    <span>{copy.profile.worksInFenzoLabel}</span>
                  </dt>
                  <dd className="font-mono-tabular font-bold text-end text-[#2D6200] dark:text-[#70E000]">
                    {worksCount}
                  </dd>
                </div>

                {personalInfoRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-start justify-between gap-4 pb-3 border-b border-[#191A1F]/8 dark:border-white/[0.06] last:border-b-0 last:pb-0"
                    >
                      <dt className="text-[#52555E] dark:text-[#92999A] flex items-center gap-2 shrink-0">
                        <AppIcon name={row.iconName} size="xs" className="text-[#2D6200] dark:text-[#70E000]" />
                        <span>{row.label}</span>
                      </dt>
                      <dd
                        className={`font-semibold text-end text-[#101114] dark:text-[#F5F7F5] ${
                          row.mono ? 'font-mono-tabular' : ''
                        }`}
                      >
                        {row.value}
                      </dd>
                    </div>
                ))}
              </dl>

              {/* Latest Additions in FENZO */}
              {latestAdditions.length > 0 && (
                <div className="pt-3 border-t border-[#191A1F]/10 dark:border-white/[0.08]">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#555E58] dark:text-[#92999A] mb-3">
                    {copy.profile.latestAdditionsTitle}
                  </h3>
                  <div className="space-y-2">
                    {latestAdditions.map((credit) => {
                      const media = CATALOG.find((m) => m.id === credit.movieId);
                      if (!media) return null;
                      return (
                        <button
                          key={credit.movieId}
                          type="button"
                          onClick={() => onOpenDetails(media)}
                          className="flex w-full items-center gap-3 rounded-xl bg-[#111412]/[0.04] dark:bg-[#202426] p-2 text-start hover:border-[#70E000]/45 border border-transparent transition-all cursor-pointer group"
                        >
                          <div className="h-12 w-9 shrink-0 overflow-hidden rounded-lg bg-[#F4F6F5] dark:bg-[#101213]">
                            <MediaImage
                              src={credit.poster}
                              alt={tText(credit.title, language)}
                              className="h-full w-full"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm font-bold text-[#101114] dark:text-[#F5F7F5] group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] truncate transition-colors">
                              {tText(credit.title, language)}
                            </p>
                            <p className="inline-flex items-center gap-1.5 text-[11px] font-mono-tabular text-[#52555E] dark:text-[#92999A]">
                              <span>{credit.year}</span>
                              <span aria-hidden="true">·</span>
                              <AppIcon name="media.rating" size={11} filled className="text-[#2D6200] dark:text-[#70E000]" />
                              <span>{credit.imdbScore}</span>
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* 3. KNOWN FOR SPOTLIGHT SECTION */}
        <ScrollReveal distance="sm">
          <KnownForShowcase
            credits={knownFor}
            language={language}
            onOpenDetails={onOpenDetails}
          />
        </ScrollReveal>

        {/* 4. COMPLETE FILMOGRAPHY SECTION */}
        <ScrollReveal distance="sm">
          <CompleteFilmography
            credits={person.filmography}
            language={language}
            onOpenDetails={onOpenDetails}
          />
        </ScrollReveal>

        {/* 5. VERIFIED AWARDS & ACHIEVEMENTS */}
        {person.awards && person.awards.length > 0 && (
          <ScrollReveal distance="sm">
            <AwardsShowcase
              awards={person.awards}
              language={language}
              onOpenDetails={onOpenDetails}
            />
          </ScrollReveal>
        )}

        {/* 6. RELATED ARTISTS & COLLABORATORS */}
        {relatedPeople.length > 0 && (
          <ScrollReveal distance="sm">
            <CastSectionRow
              title={copy.profile.relatedArtistsTitle}
              subtitle={copy.profile.relatedArtistsSubtitle}
              people={relatedPeople}
              language={language}
              favoritePersonIds={favoritePersonIds}
              onSelectPerson={onSelectPerson}
              onToggleFavorite={onToggleFavoritePerson}
            />
          </ScrollReveal>
        )}
      </div>
    </article>
  );
};
