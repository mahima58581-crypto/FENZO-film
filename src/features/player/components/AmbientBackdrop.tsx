import React from 'react';
import { PlayerMode } from '../types';

interface AmbientBackdropProps {
  mode: PlayerMode;
}

/**
 * Subtle blurred Electric Blue & Neon Lime cinema glow behind the player stage.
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
        className="absolute -top-24 inset-x-0 mx-auto h-[420px] w-[780px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(157, 159, 168, 0.34) 0%, rgba(25, 26, 31, 0.38) 55%, rgba(16, 17, 20, 0) 100%)',
        }}
      />
      <div
        className="absolute top-1/2 inset-x-0 mx-auto h-[300px] w-[540px] -translate-y-1/2 rounded-full blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(112, 224, 0, 0.14) 0%, rgba(157, 159, 168, 0.14) 52%, rgba(16, 17, 20, 0) 100%)',
        }}
      />
    </div>
  );
};
