import React from 'react';
import { PlayerMode } from '../types';

interface AmbientBackdropProps {
  mode: PlayerMode;
}

/**
 * Subtle blurred Midnight Navy & Electric Yellow cinema glow behind the player stage.
 * Uses static compositor-friendly radial gradients without expensive continuous animations.
 */
export const AmbientBackdrop: React.FC<AmbientBackdropProps> = ({ mode }) => {
  if (mode === 'fullscreen') return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500 ${
        mode === 'theater' ? 'opacity-45' : 'opacity-85'
      }`}
    >
      <div
        className="absolute -top-24 start-1/2 h-[420px] w-[780px] -translate-x-1/2 rtl:translate-x-1/2 rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(18, 54, 106, 0.55) 0%, rgba(8, 26, 56, 0.25) 55%, rgba(5, 11, 22, 0) 100%)',
        }}
      />
      <div
        className="absolute top-1/2 start-1/2 h-[300px] w-[540px] -translate-x-1/2 rtl:translate-x-1/2 -translate-y-1/2 rounded-full blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 208, 0, 0.13) 0%, rgba(18, 54, 106, 0.14) 52%, rgba(5, 11, 22, 0) 100%)',
        }}
      />
    </div>
  );
};
