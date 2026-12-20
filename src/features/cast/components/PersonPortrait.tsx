import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { FenzoHexagonLoader } from '../../../components/loading';
import {
  hasImageFailed,
  isImageCached,
  markImageFailed,
  markImageLoaded,
} from '../../../utils/imageCache';

interface PersonPortraitProps {
  src: string | null;
  alt: string;
  nameFallback: string;
  personId?: string;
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
  personId,
  className = '',
  imageClassName = '',
  loading = 'lazy',
  showSpotlightLighting = true,
}) => {
  const cleanSrc = typeof src === 'string' ? src.trim() : '';
  const imgRef = useRef<HTMLImageElement>(null);

  const [loaded, setLoaded] = useState<boolean>(() => isImageCached(cleanSrc));
  const [errored, setErrored] = useState<boolean>(() =>
    cleanSrc ? hasImageFailed(cleanSrc) : true
  );

  useEffect(() => {
    if (!cleanSrc) {
      setLoaded(false);
      setErrored(true);
      return;
    }
    if (hasImageFailed(cleanSrc)) {
      setLoaded(false);
      setErrored(true);
      return;
    }
    setErrored(false);
    setLoaded(isImageCached(cleanSrc));
  }, [cleanSrc]);

  useLayoutEffect(() => {
    const el = imgRef.current;
    if (!el || !cleanSrc || errored) return;
    if (el.complete && el.naturalWidth > 0) {
      markImageLoaded(cleanSrc);
      setLoaded(true);
    }
  }, [cleanSrc, errored]);

  if (errored || !cleanSrc) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#F8FAF8] dark:from-[#202426] via-[#191D1F] to-[#101213] text-[#141815] dark:text-[#F5F7F5] select-none ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_22%,rgba(112,224,0,0.16),transparent_62%)]"
        />
        <AppIcon name="media.trailer" size="xl" className="relative text-[#2D6200]/80 dark:text-[#70E000]/80 mb-2" />
        <span className="relative text-xl sm:text-2xl font-bold tracking-wider text-[#141815] dark:text-[#F5F7F5]">
          {getInitials(nameFallback)}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-white dark:bg-[#191D1F] ${className}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="fenzo-skeleton fenzo-skeleton-on-dark absolute inset-0 flex items-center justify-center"
        >
          <FenzoHexagonLoader
            size="sm"
            showLabel={false}
            showDots={false}
            className="opacity-70"
          />
        </div>
      )}
      <img
        ref={imgRef}
        src={cleanSrc}
        alt={alt}
        loading={loading}
        decoding="async"
        draggable={false}
        referrerPolicy="no-referrer"
        onLoad={() => {
          markImageLoaded(cleanSrc);
          setLoaded(true);
        }}
        onError={() => {
          markImageFailed(cleanSrc, {
            contentId: personId ? `person:${personId}` : 'person',
            alt,
          });
          setErrored(true);
        }}
        className={`h-full w-full object-cover object-top transition-[opacity,transform] duration-300 ease-out ${
          loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02]'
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
