import React, { useEffect, useState } from 'react';
import { Clapperboard } from 'lucide-react';

interface PersonPortraitProps {
  src: string | null;
  alt: string;
  nameFallback: string;
  className?: string;
  imageClassName?: string;
  loading?: 'lazy' | 'eager';
  showSpotlightLighting?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FZ';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export const PersonPortrait: React.FC<PersonPortraitProps> = ({
  src,
  alt,
  nameFallback,
  className = '',
  imageClassName = '',
  loading = 'lazy',
  showSpotlightLighting = true,
}) => {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setErrored(false);
  }, [src]);

  if (errored || !src) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#202426] via-[#191D1F] to-[#101213] text-[#F5F7F5] select-none ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_22%,rgba(112,224,0,0.16),transparent_62%)]"
        />
        <Clapperboard className="relative h-6 w-6 text-[#70E000]/80 mb-2" aria-hidden="true" />
        <span className="relative text-xl sm:text-2xl font-bold tracking-wider text-[#F5F7F5]">
          {getInitials(nameFallback)}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#191D1F] ${className}`}>
      {!loaded && <div aria-hidden="true" className="fenzo-skeleton absolute inset-0" />}
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        draggable={false}
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        className={`h-full w-full object-cover object-top transition-[opacity,transform,filter] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          loaded ? 'opacity-100 scale-100 blur-0' : 'opacity-0 scale-[1.04] blur-md'
        } ${imageClassName}`}
      />
      {showSpotlightLighting && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101213] via-[#101213]/20 to-transparent opacity-80"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(245,247,245,0.08),transparent_55%)]"
          />
        </>
      )}
    </div>
  );
};
