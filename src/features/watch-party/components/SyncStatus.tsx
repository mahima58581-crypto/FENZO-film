import React from 'react';
import { AppIcon } from '../../../components/icons';
import { FenzoHexagonLoader } from '../../../components/loading';
import { Language } from '../../../types/streaming';
import { SyncConnectionStatus } from '../types/watchParty';
import { WATCH_PARTY_COPY } from '../utils/watchPartyCopy';

interface SyncStatusProps {
  status: SyncConnectionStatus;
  language: Language;
  onResync?: () => void;
  compact?: boolean;
}

export const SyncStatus: React.FC<SyncStatusProps> = ({
  status,
  language,
  onResync,
  compact = false,
}) => {
  const copy = WATCH_PARTY_COPY[language].cinema;

  if (status === 'synced') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#555E58] dark:text-[#A0A4AB]">
        <AppIcon name="ui.success" size={15} tone="active" className="shrink-0" />
        <span className="text-[#141815]/90 dark:text-[#F5F5F5]/90">{copy.syncStates.synced}</span>
      </span>
    );
  }

  if (status === 'connecting') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#555E58] dark:text-[#A0A4AB]">
        <FenzoHexagonLoader size="xs" showLabel={false} showDots={false} />
        <span>{copy.syncStates.connecting}</span>
      </span>
    );
  }

  if (status === 'reconnecting') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
        <FenzoHexagonLoader size="xs" speed="fast" showLabel={false} showDots={false} />
        <span>{copy.syncStates.reconnecting}</span>
      </span>
    );
  }

  // out-of-sync
  return (
    <span className="inline-flex items-center gap-2 text-xs font-medium text-amber-300">
      <span className="inline-flex items-center gap-1.5">
        <AppIcon name="ui.error" size={15} className="shrink-0" />
        <span>{copy.syncStates.outOfSync}</span>
      </span>
      {onResync && !compact && (
        <button
          type="button"
          onClick={onResync}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#70E000]/15 border border-[#70E000]/45 text-[11px] font-semibold text-[#2D6200] dark:text-[#70E000] hover:bg-[#70E000] hover:text-[#080A09] transition-colors cursor-pointer"
        >
          <AppIcon name="party.sync" size={13} />
          <span>{copy.backToSyncCta}</span>
        </button>
      )}
    </span>
  );
};
