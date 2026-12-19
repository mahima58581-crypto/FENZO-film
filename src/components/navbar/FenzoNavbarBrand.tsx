import React from 'react';
import { FENZO_LOGO_SRC } from '../FenzoWordmark';
import './FenzoNavbarBrand.css';

interface FenzoNavbarBrandProps {
  size?: 'sm' | 'md';
  onHeroOverlay?: boolean;
  className?: string;
}

const WORDMARK_LETTERS = [
  { char: 'F', accent: false },
  { char: 'E', accent: false },
  { char: 'N', accent: false },
  { char: 'Z', accent: true },
  { char: 'O', accent: true },
] as const;

export const FenzoNavbarBrand: React.FC<FenzoNavbarBrandProps> = ({
  size = 'md',
  onHeroOverlay = false,
  className = '',
}) => {
  return (
    <span
      className={`fenzo-brand-root ${
        size === 'sm' ? 'is-size-sm' : 'is-size-md'
      } ${onHeroOverlay ? 'fenzo-brand-on-hero' : ''} ${className}`}
    >
      {/* Original FENZO Emblem with preserved scale+fade entrance, aura & silhouette-masked glint */}
      <span className="fenzo-brand-emblem-wrap" aria-hidden="true">
        <span className="fenzo-brand-emblem-aura" />
        <img
          src={FENZO_LOGO_SRC}
          alt=""
          decoding="async"
          className="fenzo-brand-emblem-img"
        />
        <span className="fenzo-brand-emblem-glint" />
      </span>

      {/* Original clean FENZO wordmark typography with staggered entrance & emerald light-wave hover */}
      <span dir="ltr" className="fenzo-brand-wordmark-wrap" aria-label="FENZO">
        <span className="fenzo-brand-wordmark-text" aria-hidden="true">
          {WORDMARK_LETTERS.map((item, idx) => (
            <span
              key={item.char}
              className={`fenzo-wm-char fenzo-wm-char-${idx} ${
                item.accent ? 'is-accent' : 'is-base'
              }`}
            >
              {item.char}
            </span>
          ))}
        </span>

        {/* Clipped light-wave overlay passing smoothly across the exact text shapes */}
        <span className="fenzo-brand-wordmark-sweep" aria-hidden="true">
          FENZO
        </span>
      </span>
    </span>
  );
};
