import React from 'react';
import { AppIcon } from '../../../components/icons';
import { Language, SubtitleLang } from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import {
  AudioTrackOption,
  PlayerPopoverType,
  PlayerSettingsTab,
  QualityOption,
  SubtitleAppearance,
  SubtitleTrackOption,
} from '../types';
import { AudioTrackPanel } from './AudioTrackPanel';
import { QualityPanel } from './QualityPanel';
import { SubtitlePanel } from './SubtitlePanel';

interface PlayerSettingsProps {
  language: Language;
  activePopover: PlayerPopoverType;
  activeTab: PlayerSettingsTab;
  playbackSpeed: number;
  qualities: QualityOption[];
  selectedQualityId: string;
  subtitles: SubtitleTrackOption[];
  selectedSubtitleLang: SubtitleLang;
  subtitleAppearance: SubtitleAppearance;
  audioTracks: AudioTrackOption[];
  selectedAudioId: string;
  ambientEnabled: boolean;
  isLowPerf: boolean;
  onSelectTab: (tab: PlayerSettingsTab) => void;
  onSelectSpeed: (speed: number) => void;
  onSelectQuality: (qualityId: string) => void;
  onSelectSubtitle: (lang: SubtitleLang) => void;
  onUpdateSubtitleAppearance: (patch: Partial<SubtitleAppearance>) => void;
  onSelectAudio: (audioId: string) => void;
  onToggleAmbient: (enabled: boolean) => void;
  onClose: () => void;
}

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

export const PlayerSettings: React.FC<PlayerSettingsProps> = React.memo(({
  language,
  activePopover,
  activeTab,
  playbackSpeed,
  qualities,
  selectedQualityId,
  subtitles,
  selectedSubtitleLang,
  subtitleAppearance,
  audioTracks,
  selectedAudioId,
  ambientEnabled,
  isLowPerf,
  onSelectTab,
  onSelectSpeed,
  onSelectQuality,
  onSelectSubtitle,
  onUpdateSubtitleAppearance,
  onSelectAudio,
  onToggleAmbient,
  onClose,
}) => {
  if (!activePopover || activePopover === 'info') return null;

  const copy = PLAYER_COPY[language];
  const resolvedTab: PlayerSettingsTab =
    activePopover === 'subtitles'
      ? 'subtitles'
      : activePopover === 'audio'
      ? 'audio'
      : activePopover === 'quality'
      ? 'quality'
      : activeTab;

  const tabs: { id: PlayerSettingsTab; label: string }[] = [
    { id: 'speed', label: copy.speed.split(' ')[0] },
    { id: 'quality', label: copy.quality },
    { id: 'subtitles', label: copy.subtitles },
    { id: 'audio', label: copy.audio },
  ];

  return (
    <>
      {/* Mobile Bottom Sheet Backdrop Scrim */}
      <div
        aria-hidden="true"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="md:hidden fixed inset-0 z-40 bg-black/55 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-label={copy.settings}
        onClick={(e) => e.stopPropagation()}
        className="fenzo-sig-panel fixed inset-x-0 bottom-0 z-50 w-full rounded-t-3xl rounded-b-none max-h-[72dvh] md:absolute md:inset-x-auto md:bottom-[78px] md:end-8 md:z-40 md:w-[calc(100vw-40px)] md:max-w-[320px] md:rounded-lg md:max-h-[62vh] overflow-hidden flex flex-col pb-[env(safe-area-inset-bottom)] md:pb-0"
      >
        {/* Mobile Grab Handle */}
        <div aria-hidden="true" className="md:hidden mx-auto mt-2.5 mb-1 h-1 w-10 rounded-full bg-white/22 shrink-0" />

        {/* Minimal Underline Tab Navigation */}
        <div className="flex items-center justify-between gap-2 px-4 pt-1.5 md:pt-2 border-b border-white/10">
          <div className="grid grid-cols-4 flex-1 gap-1">
            {tabs.map((tab) => {
              const active = resolvedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`fenzo-sig-tab min-h-[42px] md:min-h-0 ${active ? 'is-active' : ''}`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="fenzo-sig-action h-9 w-9 md:h-7 md:w-7 -me-1 shrink-0"
          >
            <AppIcon name="ui.close" size="xs" />
          </button>
        </div>

        {/* Scrollable Panel Body */}
        <div className="p-4 overflow-y-auto no-scrollbar">
        {resolvedTab === 'speed' && (
          <div className="space-y-4">
            <div className="space-y-1">
              {SPEED_OPTIONS.map((spd) => {
                const selected = playbackSpeed === spd;
                return (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => onSelectSpeed(spd)}
                    className={`fenzo-sig-option tabular-nums ${selected ? 'is-selected' : ''}`}
                  >
                    <span>{spd}x</span>
                    {selected && <AppIcon name="ui.check" size="xs" className="text-[#70E000] shrink-0" />}
                  </button>
                );
              })}
            </div>

            {!isLowPerf && (
              <div className="pt-3 border-t border-white/10 flex items-center justify-between px-1">
                <span className="text-xs text-[#A0AAA2]">{copy.ambientLight}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={ambientEnabled}
                  onClick={() => onToggleAmbient(!ambientEnabled)}
                  className={`text-xs font-medium tracking-wide cursor-pointer transition-colors ${
                    ambientEnabled ? 'text-[#70E000]' : 'text-[#A0AAA2]'
                  }`}
                >
                  {ambientEnabled ? copy.on : copy.off}
                </button>
              </div>
            )}
          </div>
        )}

        {resolvedTab === 'quality' && (
          <QualityPanel
            language={language}
            qualities={qualities}
            selectedQualityId={selectedQualityId}
            onSelectQuality={onSelectQuality}
          />
        )}

        {resolvedTab === 'subtitles' && (
          <SubtitlePanel
            language={language}
            subtitles={subtitles}
            selectedSubtitleLang={selectedSubtitleLang}
            subtitleAppearance={subtitleAppearance}
            onSelectSubtitle={onSelectSubtitle}
            onUpdateSubtitleAppearance={onUpdateSubtitleAppearance}
          />
        )}

        {resolvedTab === 'audio' && (
          <AudioTrackPanel
            language={language}
            audioTracks={audioTracks}
            selectedAudioId={selectedAudioId}
            onSelectAudio={onSelectAudio}
          />
        )}
      </div>
    </div>
    </>
  );
});

PlayerSettings.displayName = 'PlayerSettings';
