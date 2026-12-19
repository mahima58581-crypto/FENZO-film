import React, { useEffect, useMemo, useState } from 'react';
import { GenreId, Language, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { GENRE_LABELS } from '../../../i18n/translations';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { LANGUAGE_LABELS } from '../data/movieMetadata';
import { DISCOVERY_COPY } from '../data/copy';
import { DiscoveryPreferences, EnrichedMovie } from '../types';
import { MagneticButton } from '../../../components/ui/MagneticButton';

const ONBOARDING_GENRES: GenreId[] = [
  'action',
  'drama',
  'comedy',
  'mystery',
  'thriller',
  'romance',
  'sci-fi',
  'adventure',
  'horror',
  'animation',
  'documentary',
  'crime',
];

interface TasteOnboardingModalProps {
  isOpen: boolean;
  language: Language;
  movies: EnrichedMovie[];
  initialPreferences: DiscoveryPreferences;
  onSave: (input: {
    favoriteGenres: GenreId[];
    favoriteActors: string[];
    preferredLanguages: string[];
  }) => void;
  onSkip: () => void;
  onClose: () => void;
}

export const TasteOnboardingModal: React.FC<TasteOnboardingModalProps> = ({
  isOpen,
  language,
  movies,
  initialPreferences,
  onSave,
  onSkip,
  onClose,
}) => {
  const copy = DISCOVERY_COPY[language].onboarding;

  const [selectedGenres, setSelectedGenres] = useState<GenreId[]>(initialPreferences.favoriteGenres);
  const [selectedActors, setSelectedActors] = useState<string[]>(initialPreferences.favoriteActors);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(
    initialPreferences.preferredLanguages
  );

  useEffect(() => {
    if (!isOpen) return;
    setSelectedGenres(initialPreferences.favoriteGenres);
    setSelectedActors(initialPreferences.favoriteActors);
    setSelectedLanguages(initialPreferences.preferredLanguages);
  }, [isOpen, initialPreferences]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const actorOptions = useMemo(() => {
    const seen = new Map<string, { en: string; ar: string; fa?: string }>();
    for (const movie of movies) {
      for (const cast of movie.cast) {
        if (!seen.has(cast.name.en)) {
          seen.set(cast.name.en, cast.name);
        }
      }
    }
    return Array.from(seen.values()).slice(0, 14);
  }, [movies]);

  const languageOptions = useMemo(() => {
    const set = new Set<string>();
    for (const movie of movies) {
      for (const lang of movie.languages) set.add(lang);
    }
    return Array.from(set);
  }, [movies]);

  if (!isOpen) return null;

  const toggleGenre = (genre: GenreId) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const toggleActor = (actorEn: string) => {
    setSelectedActors((prev) =>
      prev.includes(actorEn) ? prev.filter((a) => a !== actorEn) : [...prev, actorEn]
    );
  };

  const toggleLanguage = (lang: string) => {
    setSelectedLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="taste-onboarding-heading"
      className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="fenzo-modal-panel relative my-auto w-full max-w-3xl rounded-3xl p-5 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20">
          <div>
            <div className="flex items-center gap-2.5">
              <FenzoWordmark variant="icon" size="sm" />
              <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#3E414A] dark:text-[#70E000]">
                {copy.kicker}
              </span>
            </div>
            <h2
              id="taste-onboarding-heading"
              className="mt-2.5 text-xl sm:text-2xl font-bold text-[#101114] dark:text-[#F5F5F7]"
            >
              {copy.title}
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-[#191A1F]/80 dark:text-[#9D9FA8] leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="subtle"
            onClick={onClose}
            aria-label={copy.skipCta}
            className="fenzo-btn fenzo-btn-icon h-10 w-10 shrink-0"
          >
            <AppIcon name="ui.close" size="xs" />
          </MagneticButton>
        </div>

        <div className="mt-6 space-y-6">
          {/* Favorite Genres */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#101114] dark:text-[#F5F5F7]">
                {copy.stepGenresTitle}
              </h3>
              <span className="text-xs text-[#3E414A] dark:text-[#70E000] font-mono-tabular font-semibold">
                {selectedGenres.length} {copy.selectedCountLabel}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {ONBOARDING_GENRES.map((genre) => {
                const active = selectedGenres.includes(genre);
                return (
                  <MagneticButton
                    key={genre}
                    type="button"
                    variant="custom"
                    magneticStrength="subtle"
                    maxOffset={3}
                    aria-pressed={active}
                    onClick={() => toggleGenre(genre)}
                    className={`fenzo-btn fenzo-btn-chip !justify-between min-h-[42px] px-3.5 py-2 text-xs sm:text-sm font-medium ${
                      active ? 'is-active' : ''
                    }`}
                  >
                    <span className="truncate">{GENRE_LABELS[genre][language]}</span>
                    {active && <AppIcon name="ui.check" size={14} className="shrink-0" />}
                  </MagneticButton>
                );
              })}
            </div>
          </div>

          {/* Optional Favorite Actors */}
          <div>
            <h3 className="text-sm font-semibold text-[#101114] dark:text-[#F5F5F7]">
              {copy.stepActorsTitle}
            </h3>
            <p className="mt-0.5 text-xs text-[#555E58] dark:text-[#9D9FA8]">
              {copy.optionalHint}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {actorOptions.map((actor) => {
                const active = selectedActors.includes(actor.en);
                return (
                  <MagneticButton
                    key={actor.en}
                    type="button"
                    variant="custom"
                    magneticStrength="subtle"
                    maxOffset={3}
                    aria-pressed={active}
                    onClick={() => toggleActor(actor.en)}
                    className={`fenzo-btn fenzo-btn-chip min-h-[38px] px-3 py-1.5 text-xs font-medium ${
                      active ? 'is-active' : ''
                    }`}
                  >
                    <span>{tText(actor, language)}</span>
                    {active && <AppIcon name="ui.check" size={14} className="shrink-0" />}
                  </MagneticButton>
                );
              })}
            </div>
          </div>

          {/* Optional Content Languages */}
          <div>
            <h3 className="text-sm font-semibold text-[#101114] dark:text-[#F5F5F7]">
              {copy.stepLanguagesTitle}
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {languageOptions.map((langKey) => {
                const active = selectedLanguages.includes(langKey);
                const labelObj = LANGUAGE_LABELS[langKey] ?? {
                  en: langKey,
                  ar: langKey,
                  fa: langKey,
                };
                return (
                  <MagneticButton
                    key={langKey}
                    type="button"
                    variant="custom"
                    magneticStrength="subtle"
                    maxOffset={3}
                    aria-pressed={active}
                    onClick={() => toggleLanguage(langKey)}
                    className={`fenzo-btn fenzo-btn-chip min-h-[38px] px-3.5 py-1.5 text-xs font-medium ${
                      active ? 'is-active' : ''
                    }`}
                  >
                    <span>{tText(labelObj, language)}</span>
                    {active && <AppIcon name="ui.check" size={14} className="shrink-0" />}
                  </MagneticButton>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-8 pt-5 border-t border-[#9D9FA8]/22 dark:border-[#9D9FA8]/20 flex flex-wrap items-center justify-between gap-3">
          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="medium"
            onClick={() => {
              onSkip();
              onClose();
            }}
            className="fenzo-btn fenzo-btn-secondary min-h-[44px] px-5 py-2.5 text-xs sm:text-sm font-medium"
          >
            {copy.skipCta}
          </MagneticButton>

          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="strong"
            onClick={() => {
              onSave({
                favoriteGenres: selectedGenres,
                favoriteActors: selectedActors,
                preferredLanguages: selectedLanguages,
              });
              onClose();
            }}
            className="fenzo-btn fenzo-btn-primary min-h-[46px] px-6 py-2.5 text-sm"
          >
            <AppIcon name="ui.ai" size="xs" />
            <span>{copy.saveCta}</span>
          </MagneticButton>
        </div>
      </div>
    </div>
  );
};
