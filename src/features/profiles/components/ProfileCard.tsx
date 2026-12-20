import React, { useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { Profile, ProfileTier } from '../models/profileModel';
import { PROFILES_COPY } from '../utils/profileCopy';

export interface ProfileCardProps {
  profile: Profile;
  language: Language;
  isActive?: boolean;
  isSelecting?: boolean;
  isDimmed?: boolean;
  editMode?: boolean;
  onSelect: (profile: Profile) => void;
  onEdit?: (profile: Profile) => void;
  className?: string;
}

/**
 * Reusable Luxury Cinematic Profile Card supporting Standard and Premium editions.
 * Full-bleed 3:4 portrait, brushed metallic framing for Premium, subtle lime selection sweep.
 */
export const ProfileCard: React.FC<ProfileCardProps> = React.memo(
  ({
    profile,
    language,
    isActive = false,
    isSelecting = false,
    isDimmed = false,
    editMode = false,
    onSelect,
    onEdit,
    className = '',
  }) => {
    const copy = PROFILES_COPY[language] || PROFILES_COPY.en;
    const [imgError, setImgError] = useState(false);

    const tier: ProfileTier = profile.tier ?? 'standard';
    const isPremium = tier === 'premium';

    const typeLabel = profile.isKids
      ? copy.kidsType
      : profile.profileType === 'teen'
      ? copy.teenType
      : copy.adultType;

    const initialLetter = (profile.name || 'F').trim().charAt(0).toUpperCase();

    const stateClasses = [
      'fenzo-profile-card',
      isPremium ? 'fenzo-profile-card--premium' : 'fenzo-profile-card--standard',
      isActive ? 'is-active' : '',
      isSelecting ? 'is-selecting' : '',
      isDimmed ? 'is-dimmed' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={`relative w-full group ${className}`}>
        <button
          type="button"
          onClick={() => (editMode && onEdit ? onEdit(profile) : onSelect(profile))}
          aria-label={`${profile.name} — ${isPremium ? copy.premiumLabel : copy.standardLabel}${
            isActive ? ` (${copy.activeLabel})` : ''
          }`}
          aria-pressed={isSelecting || isActive}
          className={`${stateClasses} cursor-pointer text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B09]`}
        >
          {/* Full-Bleed Cinematic Portrait */}
          {!imgError && profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              loading="eager"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="fenzo-profile-portrait absolute inset-0 h-full w-full object-cover object-top"
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#19231B] via-[#111713] to-[#080B09]"
            >
              <span className="text-5xl font-semibold tracking-tight text-[#F5F7F4]/80">
                {initialLetter}
              </span>
            </div>
          )}

          {/* Subtle Ambient Lime Edge Shift (Premium / Active / Selecting) */}
          <div aria-hidden="true" className="fenzo-profile-aura pointer-events-none absolute inset-0 z-[2]" />

          {/* Lower Readability Scrim — Portrait Face Stays Unobstructed */}
          <div aria-hidden="true" className="fenzo-profile-scrim pointer-events-none absolute inset-0 z-[2]" />

          {/* Diagonal Metallic-Lime Light Sweep */}
          <div aria-hidden="true" className="fenzo-profile-sweep" />

          {/* Precision Corner Brackets (Premium Edition Only) */}
          {isPremium && (
            <>
              <span aria-hidden="true" className="fenzo-profile-bracket top-2.5 start-2.5 border-t border-s" />
              <span aria-hidden="true" className="fenzo-profile-bracket top-2.5 end-2.5 border-t border-e" />
              <span aria-hidden="true" className="fenzo-profile-bracket bottom-2.5 start-2.5 border-b border-s" />
              <span aria-hidden="true" className="fenzo-profile-bracket bottom-2.5 end-2.5 border-b border-e" />
            </>
          )}

          {/* Top Row — Quiet Unboxed Tier Mark & Lock Icon */}
          <div className="relative z-[5] flex items-center justify-between gap-2 p-3.5 sm:p-4">
            {isPremium ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.06em] text-[#F5F7F4] drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)]">
                <svg
                  aria-hidden="true"
                  width="10"
                  height="10"
                  viewBox="0 0 12 12"
                  fill="none"
                  className="shrink-0 text-[#70E000]"
                >
                  <path d="M6 0.5L11.5 6L6 11.5L0.5 6L6 0.5Z" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M6 3.5L8.5 6L6 8.5L3.5 6L6 3.5Z" fill="currentColor" />
                </svg>
                <span>{copy.premiumLabel}</span>
              </span>
            ) : profile.isKids ? (
              <span className="text-[11px] font-medium tracking-[0.04em] text-[#F5F7F4]/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)]">
                {copy.kidsBadge}
              </span>
            ) : (
              <span />
            )}

            {profile.pinCodeHash && (
              <span
                aria-label={copy.pinProtected}
                className={`flex h-7 w-7 items-center justify-center rounded-lg bg-[#080B09]/70 text-[#F5F7F4]/90 border border-white/15 backdrop-blur-sm transition-opacity duration-200 ${
                  onEdit && !editMode ? 'group-hover:opacity-0' : ''
                }`}
              >
                <AppIcon name="party.private" size={13} />
              </span>
            )}
          </div>

          {/* Edit Mode Subtle Center Overlay */}
          {editMode && (
            <div className="absolute inset-0 z-[7] flex items-center justify-center bg-[#080B09]/52 backdrop-blur-[1.5px] transition-opacity duration-200">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#70E000]/70 bg-[#111713]/92 text-[#F5F7F4] shadow-[0_8px_28px_rgba(0,0,0,0.75)]">
                <AppIcon name="profile.edit" size={18} className="text-[#70E000]" />
              </div>
            </div>
          )}

          {/* Bottom Typography Area — Clean, Crisp, Minimal */}
          <div className="relative z-[5] mt-auto p-3.5 sm:p-4 pt-6 flex flex-col gap-1">
            <h3 className="text-[17px] sm:text-lg font-semibold tracking-tight text-[#F5F7F4] truncate drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              {profile.name}
            </h3>

            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs text-[#A0AAA2]">
              <div className="flex items-center gap-1.5 min-w-0 truncate">
                <span className="truncate">{typeLabel}</span>
                {isActive && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#70E000] font-medium shrink-0">{copy.activeLabel}</span>
                  </>
                )}
              </div>

              {!editMode && (
                <span className="fenzo-profile-action-hint shrink-0 inline-flex items-center gap-1 text-[11px] font-medium text-[#F5F7F4]">
                  <span className="sr-only">{copy.enterCinema}</span>
                  <svg
                    aria-hidden="true"
                    width="12"
                    height="12"
                    viewBox="0 0 16 16"
                    fill="none"
                    className="text-[#70E000] rtl:rotate-180"
                  >
                    <path
                      d="M3 8H13M13 8L9 4M13 8L9 12"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              )}
            </div>
          </div>

          {/* Active Hairline Accent Rule Along Bottom Edge */}
          {(isActive || isSelecting) && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] h-[2px] bg-[#70E000]"
            />
          )}
        </button>

        {/* Quick Edit Button (Separate Sibling for Valid HTML Accessibility) */}
        {onEdit && !editMode && !isDimmed && !isSelecting && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(profile);
            }}
            aria-label={`${copy.editProfile} ${profile.name}`}
            title={`${copy.editProfile} ${profile.name}`}
            className="absolute top-3 end-3 z-[8] flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#080B09]/72 text-[#F5F7F4]/85 backdrop-blur-sm opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:border-[#70E000]/70 hover:text-[#70E000] transition-all duration-200 cursor-pointer"
          >
            <AppIcon name="profile.edit" size={13} />
          </button>
        )}
      </div>
    );
  }
);

ProfileCard.displayName = 'ProfileCard';
