import React from 'react';
import { AppIcon } from '../../../components/icons';
import { Language, tText } from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import { AudioTrackOption } from '../types';

interface AudioTrackPanelProps {
  language: Language;
  audioTracks: AudioTrackOption[];
  selectedAudioId: string;
  onSelectAudio: (audioId: string) => void;
}

export const AudioTrackPanel: React.FC<AudioTrackPanelProps> = React.memo(({
  language,
  audioTracks,
  selectedAudioId,
  onSelectAudio,
}) => {
  const copy = PLAYER_COPY[language];
  const availableTracks = audioTracks.filter((a) => a.available);

  return (
    <div className="space-y-1.5">
      {availableTracks.map((track) => {
        const selected = selectedAudioId === track.id;
        return (
          <button
            key={track.id}
            type="button"
            onClick={() => onSelectAudio(track.id)}
            className={`fenzo-sig-option ${selected ? 'is-selected' : ''}`}
          >
            <div className="text-start min-w-0">
              <div className="truncate">{tText(track.label, language)}</div>
              {track.channelNote && (
                <div className="text-[10px] tabular-nums text-[#A0AAA2]/80 mt-0.5">
                  {track.channelNote}
                </div>
              )}
            </div>
            {selected && <AppIcon name="ui.check" size="xs" className="text-[#70E000] shrink-0" />}
          </button>
        );
      })}

      {availableTracks.length <= 1 && (
        <p className="px-2 pt-2 text-[11px] text-[#A0AAA2] leading-relaxed">
          {copy.singleAudioNote}
        </p>
      )}
    </div>
  );
});

AudioTrackPanel.displayName = 'AudioTrackPanel';
