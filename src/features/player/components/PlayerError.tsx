import React from 'react';
import { AppIcon } from '../../../components/icons';
import { FenzoOfflineOverlay } from '../../../components/errors';
import { Language } from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import { PlayerErrorState } from '../types';

interface PlayerErrorProps {
  language: Language;
  errorState: PlayerErrorState | null;
  isChecking?: boolean;
  savedPositionSeconds?: number | null;
  onRetry: () => Promise<boolean> | void;
  onClose: () => void;
}

export const PlayerError: React.FC<PlayerErrorProps> = React.memo(({
  language,
  errorState,
  isChecking = false,
  savedPositionSeconds = null,
  onRetry,
  onClose,
}) => {
  if (!errorState) return null;

  if (errorState.code === 'network_error') {
    return (
      <FenzoOfflineOverlay
        language={language}
        isChecking={isChecking}
        savedPositionSeconds={savedPositionSeconds}
        onReconnect={onRetry}
        onClose={onClose}
      />
    );
  }

  const copy = PLAYER_COPY[language];

  const titleByCode: Record<PlayerErrorState['code'], string> = {
    missing_source: copy.errors.sourceMissingTitle,
    unsupported_format: copy.errors.errorTitle,
    network_error: copy.errors.offlineTitle,
    playback_failed: copy.errors.errorTitle,
    access_denied: copy.errors.accessDeniedTitle,
    subscription_expired: copy.errors.expiredTitle,
    fullscreen_error: copy.errors.errorTitle,
  };

  return (
    <div
      role="alert"
      onClick={(e) => e.stopPropagation()}
      className="absolute inset-0 z-35 flex items-center justify-center bg-[#080B09]/94 backdrop-blur-sm p-6"
    >
      <div className="fenzo-sig-panel w-full max-w-sm rounded-lg p-7 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#70E000]/35 text-[#70E000]">
          <AppIcon
            name="ui.info"
            size="md"
          />
        </div>

        <h3 className="mt-4 text-base font-medium tracking-[-0.01em] text-[#F5F7F4]">
          {titleByCode[errorState.code]}
        </h3>

        <p className="mt-2 text-xs text-[#A0AAA2] leading-relaxed">
          {errorState.message}
        </p>

        <div className="mt-6 flex items-center justify-center gap-3">
          {errorState.recoverable && (
            <button
              type="button"
              onClick={() => void onRetry()}
              className="fenzo-btn fenzo-btn-primary min-h-[38px] px-5 text-xs"
            >
              <span>{copy.errors.retry}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="fenzo-sig-option w-auto px-4 min-h-[38px] border border-white/12 text-xs text-[#F5F7F4]"
          >
            {copy.errors.returnToPage}
          </button>
        </div>
      </div>
    </div>
  );
});

PlayerError.displayName = 'PlayerError';
