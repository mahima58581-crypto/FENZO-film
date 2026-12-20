import React from 'react';
import { AppIcon } from '../../../components/icons';
import { Language } from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import { QualityOption } from '../types';

interface QualityPanelProps {
  language: Language;
  qualities: QualityOption[];
  selectedQualityId: string;
  onSelectQuality: (qualityId: string) => void;
}

export const QualityPanel: React.FC<QualityPanelProps> = React.memo(({
  language,
  qualities,
  selectedQualityId,
  onSelectQuality,
}) => {
  const copy = PLAYER_COPY[language];
  const supported = qualities.filter((q) => q.available);
  const concreteCount = supported.filter((q) => !q.isAuto).length;

  return (
    <div className="space-y-1.5">
      {supported.map((q) => {
        const selected = selectedQualityId === q.id;
        return (
          <button
            key={q.id}
            type="button"
            onClick={() => onSelectQuality(q.id)}
            className={`fenzo-sig-option ${selected ? 'is-selected' : ''}`}
          >
            <div className="flex items-center gap-2.5">
              <span>{q.label}</span>
              <span className="text-[11px] tabular-nums text-[#A0AAA2]/75">
                {q.resolution}
              </span>
            </div>
            {selected && <AppIcon name="ui.check" size="xs" className="text-[#70E000] shrink-0" />}
          </button>
        );
      })}

      {concreteCount <= 1 && (
        <p className="px-2 pt-2 text-[11px] text-[#A0AAA2] leading-relaxed">
          {copy.singleQualityNote}
        </p>
      )}
    </div>
  );
});

QualityPanel.displayName = 'QualityPanel';
