import React, { useEffect } from 'react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { AppIcon } from '../../../components/icons';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { MediaImage } from '../../../components/MediaImage';
import { castService } from '../services/castService';
import { CATALOG } from '../../../data/catalog';
import { MagneticButton } from '../../../components/ui/MagneticButton';

interface PersonDetailsModalProps {
  personId: string | null;
  language: Language;
  onClose: () => void;
  onOpenDetails: (item: MediaItem) => void;
}

export const PersonDetailsModal: React.FC<PersonDetailsModalProps> = ({
  personId,
  language,
  onClose,
  onOpenDetails,
}) => {
  useEffect(() => {
    if (!personId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [personId, onClose]);

  if (!personId) return null;

  const person = castService.getPersonById(personId);
  if (!person) return null;

  const bioText = person.biography ? tText(person.biography, language) : null;
  const personName = tText(person.name, language);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="fenzo-modal-panel relative w-full max-w-2xl rounded-3xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto no-scrollbar"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#9D9FA8]/70 to-transparent"
        />

        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <FenzoWordmark variant="mark" size="sm" />
          <MagneticButton
            type="button"
            variant="custom"
            magneticStrength="subtle"
            onClick={onClose}
            aria-label="Close"
            className="fenzo-btn fenzo-btn-icon h-9 w-9"
          >
            <AppIcon name="ui.close" size="xs" />
          </MagneticButton>
        </div>

        {/* Person Header Profile */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="relative h-28 w-28 sm:h-36 sm:w-36 shrink-0 overflow-hidden rounded-2xl bg-[#111412]/10 dark:bg-[#101114] ring-2 ring-[#9D9FA8]/45 dark:ring-[#9D9FA8]/55 shadow-xl">
            {person.profileImage ? (
              <MediaImage
                src={person.profileImage}
                alt={personName}
                titleFallback={personName}
                loading="eager"
                className="h-full w-full"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[#191A1F]/70 dark:text-[#9D9FA8]">
                <AppIcon name="nav.profile" size={48} />
              </div>
            )}
          </div>

          <div className="text-center sm:text-start min-w-0">
            <span className="text-xs font-bold uppercase tracking-wider text-[#3E414A] dark:text-[#70E000]">
              {person.knownForDepartment}
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#101114] dark:text-[#F5F5F7]">
              {personName}
            </h2>
            {person.originalName && person.originalName !== personName && (
              <p className="mt-0.5 text-xs text-[#191A1F]/75 dark:text-[#9D9FA8]">
                Original Name: <span className="text-[#101114] dark:text-[#F5F5F7]">{person.originalName}</span>
              </p>
            )}

            {bioText && (
              <p className="mt-3 text-xs sm:text-sm text-[#191A1F]/85 dark:text-[#F5F5F7]/85 leading-relaxed">
                {bioText}
              </p>
            )}
          </div>
        </div>

        {/* Filmography Section */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#3E414A] dark:text-[#70E000] mb-3">
            {language === 'fa' ? 'فیلم‌شناسی و آثار' : language === 'ar' ? 'الأعمال والفيلموغرافيا' : 'Filmography & Credits'}
          </h3>

          {person.filmography.length === 0 ? (
            <p className="text-xs text-[#191A1F]/75 dark:text-[#9D9FA8]">No verified filmography records found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {person.filmography.map((credit) => {
                const catalogItem = CATALOG.find((m) => m.id === credit.movieId);
                return (
                  <button
                    key={`${credit.movieId}-${credit.department}`}
                    type="button"
                    onClick={() => {
                      if (catalogItem) {
                        onClose();
                        onOpenDetails(catalogItem);
                      }
                    }}
                    className="flex items-center gap-3 rounded-2xl bg-[#F5F5F7] dark:bg-[#101114]/85 p-2.5 border border-[#9D9FA8]/22 hover:border-[#9D9FA8] hover:bg-[#3E414A]/10 dark:hover:bg-[#3E414A]/20 transition-all text-start cursor-pointer group"
                  >
                    <MediaImage
                      src={credit.poster}
                      alt={tText(credit.title, language)}
                      className="h-14 w-10 rounded-lg shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#3E414A] dark:text-[#70E000]">
                        <span className="font-mono-tabular">{credit.year}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{credit.creditType}</span>
                      </div>
                      <h4 className="font-bold text-xs text-[#101114] dark:text-[#F5F5F7] truncate group-hover:text-[#3E414A] dark:group-hover:text-[#70E000]">
                        {tText(credit.title, language)}
                      </h4>
                      <p className="text-[11px] text-[#191A1F]/75 dark:text-[#9D9FA8] truncate">
                        {credit.character
                          ? `as ${tText(credit.character, language)}`
                          : credit.job
                          ? tText(credit.job, language)
                          : ''}
                      </p>
                    </div>
                    <AppIcon name="nav.movies" size="xs" className="text-[#191A1F]/70 dark:text-[#9D9FA8] shrink-0 group-hover:text-[#3E414A] dark:group-hover:text-[#70E000]" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
