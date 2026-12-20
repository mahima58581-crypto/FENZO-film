import React from 'react';
import { PlayerMode } from '../types';

interface AmbientBackdropProps {
  mode: PlayerMode;
  enabled?: boolean;
}

/**
 * Optional subtle ambient glow around the Hybrid Cinematic Player stage.
 * Automatically disabled in fullscreen or when turned off / low-performance device detected.
 */
export const AmbientBackdrop: React.FC<AmbientBackdropProps> = React.memo(({
  mode,
  enabled = true,
}) => {
  if (mode === 'fullscreen' || !enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500 ${
        mode === 'theater' ? 'opacity-40' : 'opacity-75'
      }`}
    >
      <div
        className="absolute -top-24 inset-x-0 mx-auto h-[420px] w-[760px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(17, 23, 19, 0.72) 0%, rgba(8, 11, 9, 0.4) 60%, rgba(8, 11, 9, 0) 100%)',
        }}
      />
      <div
        className="absolute top-1/2 inset-x-0 mx-auto h-[280px] w-[520px] -translate-y-1/2 rounded-full blur-[140px]"
        style={{
          background:
            'radial-gradient(circle, rgba(112, 224, 0, 0.11) 0%, rgba(17, 23, 19, 0.12) 55%, rgba(8, 11, 9, 0) 100%)',
        }}
      />
    </div>
  );
});

AmbientBackdrop.displayName = 'AmbientBackdrop';
