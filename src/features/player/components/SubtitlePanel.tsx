import React from 'react';
import { AppIcon } from '../../../components/icons';
import { Language, SubtitleLang, SubtitleSize, tText } from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import {
  SubtitleAppearance,
  SubtitleBackdropOpacity,
  SubtitlePosition,
  SubtitleTrackOption,
} from '../types';

interface SubtitlePanelProps {
  language: Language;
  subtitles: SubtitleTrackOption[];
  selectedSubtitleLang: SubtitleLang;
  subtitleAppearance: SubtitleAppearance;
  onSelectSubtitle: (lang: SubtitleLang) => void;
  onUpdateSubtitleAppearance: (patch: Partial<SubtitleAppearance>) => void;
}

export const SubtitlePanel: React.FC<SubtitlePanelProps> = React.memo(({
  language,
  subtitles,
  selectedSubtitleLang,
  subtitleAppearance,
  onSelectSubtitle,
  onUpdateSubtitleAppearance,
}) => {
  const copy = PLAYER_COPY[language];
  const selectable = subtitles.filter((s) => s.id === 'off' || s.available);
  const availableCount = selectable.filter((s) => s.id !== 'off').length;

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        {selectable.map((track) => {
          const selected = selectedSubtitleLang === track.id;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => onSelectSubtitle(track.id)}
              className={`fenzo-sig-option ${selected ? 'is-selected' : ''}`}
            >
              <span>{tText(track.label, language)}</span>
              {selected && <AppIcon name="ui.check" size="xs" className="text-[#70E000] shrink-0" />}
            </button>
          );
        })}

        {availableCount === 0 && (
          <p className="px-2 pt-1 text-[11px] text-[#A0AAA2] leading-relaxed">
            {copy.noSubtitlesNote}
          </p>
        )}
      </div>

      {selectedSubtitleLang !== 'off' && (
        <div className="pt-3 border-t border-white/10 space-y-3.5">
          {/* Text Size */}
          <div className="space-y-1.5">
            <p className="text-[11px] text-[#A0AAA2] px-0.5">{copy.subtitleSizeLabel}</p>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: 'small', label: copy.subtitleSizeSmall },
                  { id: 'medium', label: copy.subtitleSizeMedium },
                  { id: 'large', label: copy.subtitleSizeLarge },
                ] as { id: SubtitleSize; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSubtitleAppearance({ size: opt.id })}
                  className={`fenzo-sig-option justify-center py-1.5 px-2 text-[11px] ${
                    subtitleAppearance.size === opt.id ? 'is-selected' : ''
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Vertical Position */}
          <div className="space-y-1.5">
            <p className="text-[11px] text-[#A0AAA2] px-0.5">{copy.subtitlePositionLabel}</p>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: 'bottom', label: copy.subtitlePosBottom },
                  { id: 'raised', label: copy.subtitlePosRaised },
                  { id: 'high', label: copy.subtitlePosHigh },
                ] as { id: SubtitlePosition; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSubtitleAppearance({ position: opt.id })}
                  className={`fenzo-sig-option justify-center py-1.5 px-2 text-[11px] ${
                    subtitleAppearance.position === opt.id ? 'is-selected' : ''
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Background Opacity */}
          <div className="space-y-1.5">
            <p className="text-[11px] text-[#A0AAA2] px-0.5">{copy.subtitleBgLabel}</p>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: 'transparent', label: copy.subtitleBgTransparent },
                  { id: 'soft', label: copy.subtitleBgSoft },
                  { id: 'cinema', label: copy.subtitleBgCinema },
                ] as { id: SubtitleBackdropOpacity; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSubtitleAppearance({ backdropOpacity: opt.id })}
                  className={`fenzo-sig-option justify-center py-1.5 px-2 text-[11px] ${
                    subtitleAppearance.backdropOpacity === opt.id ? 'is-selected' : ''
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

SubtitlePanel.displayName = 'SubtitlePanel';
