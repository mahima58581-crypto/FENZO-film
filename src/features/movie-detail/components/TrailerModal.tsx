import React, { useEffect, useRef, useState } from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { MagneticButton } from '../../../components/ui/MagneticButton';
import { FenzoLoadingScreen } from '../../../components/loading';
import { MOVIE_DETAIL_COPY } from '../utils/movieDetailCopy';

interface TrailerModalProps {
  isOpen: boolean;
  movieTitle: string;
  trailerUrl: string | null;
  posterUrl?: string | null;
  language: Language;
  onClose: () => void;
}

export const TrailerModal: React.FC<TrailerModalProps> = ({
  isOpen,
  movieTitle,
  trailerUrl,
  posterUrl,
  language,
  onClose,
}) => {
  const copy = MOVIE_DETAIL_COPY[language].trailerModal;
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [retrySeed, setRetrySeed] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    setIsLoading(Boolean(trailerUrl));
    setHasError(false);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [isOpen, trailerUrl, onClose]);

  if (!isOpen) return null;

  const toggleFullscreen = async () => {
    const target = containerRef.current;
    if (!target) return;
    try {
      if (!document.fullscreenElement && target.requestFullscreen) {
        await target.requestFullscreen();
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen browser restrictions
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${copy.titlePrefix}: ${movieTitle}`}
      className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        ref={containerRef}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl rounded-2xl bg-[#191A1F] border border-[#9D9FA8]/30 shadow-[0_32px_90px_rgba(16,17,20,0.94)] overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#9D9FA8]/70 to-transparent"
        />
        {/* Top Theater Bar */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#9D9FA8]/22 bg-[#101114]/90 backdrop-blur-md">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-[#70E000]">{copy.titlePrefix}</p>
            <h2 className="text-sm sm:text-base font-semibold text-[#F5F5F7] truncate">
              {movieTitle}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {trailerUrl && (
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="subtle"
                onClick={() => void toggleFullscreen()}
                aria-label={isFullscreen ? copy.exitFullscreen : copy.fullscreen}
                className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-9 w-9"
              >
                {isFullscreen ? (
                  <AppIcon name="player.collapse" size="xs" />
                ) : (
                  <AppIcon name="player.expand" size="xs" />
                )}
              </MagneticButton>
            )}
            <MagneticButton
              type="button"
              variant="custom"
              magneticStrength="subtle"
              onClick={onClose}
              aria-label={copy.close}
              className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-9 w-9"
            >
              <AppIcon name="ui.close" size="xs" />
            </MagneticButton>
          </div>
        </div>

        {/* Responsive Video Viewport */}
        <div className="relative aspect-video w-full bg-[#101114] flex items-center justify-center">
          {!trailerUrl ? (
            <div className="px-6 text-center max-w-md">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#191A1F] text-[#F5F5F7] border border-[#9D9FA8]/25">
                <AppIcon name="nav.movies" size="xl" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#F5F5F7]">
                {copy.unavailableTitle}
              </h3>
              <p className="mt-1.5 text-sm text-[#9D9FA8]">{copy.unavailableDesc}</p>
            </div>
          ) : hasError ? (
            <div className="px-6 text-center max-w-md">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#191A1F] text-[#70E000] border border-[#70E000]/45">
                <AppIcon name="ui.error" size="xl" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#F5F5F7]">{copy.errorTitle}</h3>
              <p className="mt-1.5 text-sm text-[#9D9FA8]">{copy.errorDesc}</p>
              <MagneticButton
                type="button"
                variant="custom"
                magneticStrength="strong"
                onClick={() => {
                  setHasError(false);
                  setIsLoading(true);
                  setRetrySeed((s) => s + 1);
                }}
                className="fenzo-btn fenzo-btn-primary mt-4 min-h-[40px] px-4 py-2 text-xs"
              >
                <AppIcon name="ui.reset" size={14} />
                <span>{copy.retry}</span>
              </MagneticButton>
            </div>
          ) : (
            <>
              <FenzoLoadingScreen
                visible={isLoading}
                fullscreen={false}
                variant="double"
                language={language}
                message={copy.loading}
                className="bg-[#080B09]/90 backdrop-blur-sm"
              />
              <video
                key={`${trailerUrl}-${retrySeed}`}
                ref={videoRef}
                src={trailerUrl}
                poster={posterUrl ?? undefined}
                controls
                autoPlay
                playsInline
                onLoadedData={() => setIsLoading(false)}
                onCanPlay={() => setIsLoading(false)}
                onError={() => {
                  setIsLoading(false);
                  setHasError(true);
                }}
                className="h-full w-full object-contain bg-[#101114]"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};
