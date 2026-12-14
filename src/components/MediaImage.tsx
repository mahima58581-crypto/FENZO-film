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
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#3E414A]/28 via-[#191A1F] to-[#101114] p-4 text-center ${className}`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(157,159,168,0.22),transparent_65%)]"
        />
        <FenzoWordmark variant="mark" size="sm" className="relative opacity-95 mb-2" />
        {titleFallback && (
          <span className="relative text-xs font-medium text-[#9D9FA8] line-clamp-2 max-w-[14ch]">
            {titleFallback}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#E5E7EB] dark:bg-[#202329] ${className}`}>
      {!loaded && <div aria-hidden="true" className="fenzo-skeleton absolute inset-0" />}
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        draggable={false}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        className={`h-full w-full object-cover transition-[opacity,transform,filter] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          loaded ? 'opacity-100 scale-100 blur-0' : 'opacity-0 scale-[1.03] blur-md'
        }`}
      />
    </div>
  );
};
