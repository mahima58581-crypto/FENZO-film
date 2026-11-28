import React, { useEffect, useState } from 'react';
import { FenzoWordmark } from './FenzoWordmark';

interface MediaImageProps {
  src: string;
  alt: string;
  className?: string;
  titleFallback?: string;
  loading?: 'lazy' | 'eager';
}

export const MediaImage: React.FC<MediaImageProps> = ({
  src,
  alt,
  className = '',
  titleFallback,
  loading = 'lazy',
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
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#12366A] via-[#081A38] to-[#0A1020] p-4 text-center ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,208,0,0.16),transparent_65%)]"
        />
        <FenzoWordmark variant="mark" size="sm" className="relative opacity-90 mb-2" />
        {titleFallback && (
          <span className="relative text-xs font-medium text-[#A9B6CA] line-clamp-2 max-w-[14ch]">
            {titleFallback}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#0A1020] ${className}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#0A1020] via-[#12366A] to-[#081A38]"
        />
      )}
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        className={`h-full w-full object-cover transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
