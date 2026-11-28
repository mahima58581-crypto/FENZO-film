import React, { useEffect, useMemo, useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { GenreId, Language, tText } from '../../../types/streaming';
import { GENRE_LABELS } from '../../../i18n/translations';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { LANGUAGE_LABELS } from '../data/movieMetadata';
import { DISCOVERY_COPY } from '../data/copy';
import { DiscoveryPreferences, EnrichedMovie } from '../types';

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050B16]/88 backdrop-blur-md p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative my-auto w-full max-w-3xl rounded-3xl bg-gradient-to-b from-[#081A38] to-[#050B16] p-5 sm:p-8 ring-1 ring-[#FFD000]/35 shadow-[0_32px_90px_-18px_rgba(5,11,22,0.98)]"
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#12366A]">
          <div>
            <div className="flex items-center gap-2.5">
              <FenzoWordmark variant="icon" size="sm" />
              <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#FFD000]">
                {copy.kicker}
              </span>
            </div>
            <h2
              id="taste-onboarding-heading"
              className="mt-2.5 text-xl sm:text-2xl font-bold text-[#F8FAFC]"
              style={{ textWrap: 'balance' }}
            >
              {copy.title}
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-[#A9B6CA] leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={copy.skipCta}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#050B16] text-[#A9B6CA] hover:bg-[#FFD000] hover:text-[#081A38] ring-1 ring-[#12366A] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 space-y-6">
          {/* Favorite Genres */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#F8FAFC]">{copy.stepGenresTitle}</h3>
              <span className="text-xs text-[#FFD000] font-mono-tabular">
                {selectedGenres.length} {copy.selectedCountLabel}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {ONBOARDING_GENRES.map((genre) => {
                const active = selectedGenres.includes(genre);
                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => toggleGenre(genre)}
                    className={`flex items-center justify-between gap-2 min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-[#FFD000] text-[#081A38] font-bold shadow-[0_8px_20px_-8px_rgba(255,208,0,0.5)]'
                        : 'bg-[#050B16]/85 text-[#F8FAFC] hover:bg-[#12366A]/65 ring-1 ring-[#12366A]'
                    }`}
                  >
                    <span className="truncate">{GENRE_LABELS[genre][language]}</span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Favorite Actors */}
          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">{copy.stepActorsTitle}</h3>
            <p className="mt-0.5 text-xs text-[#A9B6CA]">{copy.optionalHint}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {actorOptions.map((actor) => {
                const active = selectedActors.includes(actor.en);
                return (
                  <button
                    key={actor.en}
                    type="button"
                    onClick={() => toggleActor(actor.en)}
                    className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-[#12366A] text-[#FFD000] ring-2 ring-[#FFD000]'
                        : 'bg-[#050B16]/85 text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A]/45 ring-1 ring-[#12366A]'
                    }`}
                  >
                    <span>{tText(actor, language)}</span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Content Languages */}
          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">{copy.stepLanguagesTitle}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {languageOptions.map((langKey) => {
                const active = selectedLanguages.includes(langKey);
                const labelObj = LANGUAGE_LABELS[langKey] ?? {
                  en: langKey,
                  ar: langKey,
                  fa: langKey,
                };
                return (
                  <button
                    key={langKey}
                    type="button"
                    onClick={() => toggleLanguage(langKey)}
                    className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-[#12366A] text-[#FFD000] ring-2 ring-[#FFD000]'
                        : 'bg-[#050B16]/85 text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A]/45 ring-1 ring-[#12366A]'
                    }`}
                  >
                    <span>{tText(labelObj, language)}</span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-8 pt-5 border-t border-[#12366A] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onSkip();
              onClose();
            }}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#050B16] hover:bg-[#12366A]/65 text-xs sm:text-sm font-medium text-[#A9B6CA] hover:text-[#F8FAFC] ring-1 ring-[#12366A] transition-colors cursor-pointer"
          >
            {copy.skipCta}
          </button>

          <button
            type="button"
            onClick={() => {
              onSave({
                favoriteGenres: selectedGenres,
                favoriteActors: selectedActors,
                preferredLanguages: selectedLanguages,
              });
              onClose();
            }}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FFD000] to-[#FFEB38] hover:brightness-105 text-sm font-bold text-[#081A38] shadow-[0_12px_28px_-8px_rgba(255,208,0,0.48)] transition-all cursor-pointer"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{copy.saveCta}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
