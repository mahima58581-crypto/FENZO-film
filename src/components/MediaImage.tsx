import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FenzoWordmark } from './FenzoWordmark';
import { FenzoHexagonLoader } from './loading';
import {
  hasImageFailed,
  isImageCached,
  markImageFailed,
  markImageLoaded,
} from '../utils/imageCache';

export interface MediaImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  imgStyle?: React.CSSProperties;
  contentId?: string;
  titleFallback?: string;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
  sizes?: string;
  srcSet?: string;
  objectPosition?: 'center' | 'top';
  ariaHidden?: boolean;
  onLoad?: () => void;
  onError?: () => void;
}

export const MediaImage: React.FC<MediaImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  imgStyle,
  contentId,
  titleFallback,
  loading = 'lazy',
  fetchPriority = 'auto',
  sizes,
  srcSet,
  objectPosition = 'center',
  ariaHidden,
  onLoad,
  onError,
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
        role={ariaHidden ? undefined : 'img'}
        aria-hidden={ariaHidden}
        aria-label={ariaHidden ? undefined : alt || titleFallback || 'FENZO artwork'}
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#23272E] via-[#15181C] to-[#0B0D0E] p-4 text-center select-none ${className}`}
      >
        {/* Subtle editorial grid & catchlight — clearly distinct from real movie artwork */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_28%_20%,rgba(112,224,0,0.2),transparent_62%),linear-gradient(135deg,rgba(255,255,255,0.04)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.04)_50%,rgba(255,255,255,0.04)_75%,transparent_75%)] bg-[length:100%_100%,18px_18px]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/45 to-transparent"
        />
        <FenzoWordmark variant="mark" size="sm" className="relative opacity-95 mb-2" />
        {titleFallback && (
          <span className="relative text-xs font-semibold text-[#C8CCD2] line-clamp-2 max-w-[15ch] leading-snug">
            {titleFallback}
          </span>
        )}
      </div>
    );
  }

  const posClass = objectPosition === 'top' ? 'object-top' : 'object-center';

  return (
    <div className={`relative overflow-hidden bg-[#181B20] ${className}`}>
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
        srcSet={srcSet}
        sizes={sizes}
        alt={ariaHidden ? '' : alt}
        aria-hidden={ariaHidden}
        loading={loading}
        decoding="async"
        fetchPriority={fetchPriority}
        draggable={false}
        referrerPolicy="no-referrer"
        style={imgStyle}
        onLoad={() => {
          markImageLoaded(cleanSrc);
          setLoaded(true);
          onLoad?.();
        }}
        onError={() => {
          markImageFailed(cleanSrc, { contentId, alt });
          setErrored(true);
          onError?.();
        }}
        className={`h-full w-full object-cover ${posClass} transition-opacity duration-200 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  );
};
