import React from 'react';
import { Film, User, X } from 'lucide-react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { castService } from '../services/castService';
import { CATALOG } from '../../../data/catalog';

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
  if (!personId) return null;

  const person = castService.getPersonById(personId);
  if (!person) return null;

  const bioText = person.biography ? tText(person.biography, language) : null;
  const personName = tText(person.name, language);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050B16]/88 backdrop-blur-md p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl bg-gradient-to-b from-[#081A38] to-[#0A1020] p-6 sm:p-8 shadow-2xl ring-1 ring-[#FFD000]/30 space-y-6 max-h-[90vh] overflow-y-auto no-scrollbar"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <FenzoWordmark variant="mark" size="sm" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A1020] text-[#A9B6CA] hover:bg-[#FFD000] hover:text-[#081A38] ring-1 ring-[#12366A] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Person Header Profile */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="relative h-28 w-28 sm:h-36 sm:w-36 shrink-0 overflow-hidden rounded-2xl bg-[#050B16] ring-2 ring-[#FFD000]/30 shadow-xl">
            {person.profileImage ? (
              <img
                src={person.profileImage}
                alt={personName}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-[#A9B6CA]">
                <User className="h-12 w-12" />
              </div>
            )}
          </div>

          <div className="text-center sm:text-start min-w-0">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#FFD000]">
              {person.knownForDepartment}
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
              {personName}
            </h2>
            {person.originalName && person.originalName !== personName && (
              <p className="mt-0.5 text-xs text-[#A9B6CA]">
                Original Name: <span className="text-[#F8FAFC]">{person.originalName}</span>
              </p>
            )}

            {bioText && (
              <p className="mt-3 text-xs sm:text-sm text-[#A9B6CA] leading-relaxed">
                {bioText}
              </p>
            )}
          </div>
        </div>

        {/* Filmography Section */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#FFD000] mb-3">
            {language === 'fa' ? 'فیلم‌شناسی و آثار' : language === 'ar' ? 'الأعمال والفيلموغرافيا' : 'Filmography & Credits'}
          </h3>

          {person.filmography.length === 0 ? (
            <p className="text-xs text-[#A9B6CA]">No verified filmography records found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {person.filmography.map((credit) => {
                const catalogItem = CATALOG.find((m) => m.id === credit.movieId);
                return (
                  <button
                    key={`${credit.movieId}-${credit.job || credit.character}`}
                    type="button"
                    onClick={() => {
                      if (catalogItem) {
                        onClose();
                        onOpenDetails(catalogItem);
                      }
                    }}
                    className="flex items-center gap-3 rounded-2xl bg-[#050B16] p-2.5 ring-1 ring-[#12366A] hover:ring-[#FFD000]/60 hover:bg-[#12366A]/50 transition-all text-start cursor-pointer group"
                  >
                    <img
                      src={credit.poster}
                      alt={tText(credit.title, language)}
                      className="h-14 w-10 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#FFD000]">
                        <span className="font-mono-tabular">{credit.year}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{credit.creditType}</span>
                      </div>
                      <h4 className="font-semibold text-xs text-[#F8FAFC] truncate group-hover:text-[#FFEB38]">
                        {tText(credit.title, language)}
                      </h4>
                      <p className="text-[11px] text-[#A9B6CA] truncate">
                        {credit.character ? `as ${credit.character}` : credit.job || ''}
                      </p>
                    </div>
                    <Film className="h-4 w-4 text-[#A9B6CA] shrink-0 group-hover:text-[#FFD000]" />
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
