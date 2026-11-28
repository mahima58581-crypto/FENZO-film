import React from 'react';
import { Check, Volume2, Captions, Gauge, SlidersHorizontal, X } from 'lucide-react';
import { Language, SubtitleLang, SubtitleSize, tText } from '../../../types/streaming';
import { PLAYER_COPY } from '../data/playerCopy';
import {
  AudioTrackOption,
  PlayerPopoverType,
  PlayerSettingsTab,
  QualityOption,
  SubtitleAppearance,
  SubtitleTrackOption,
} from '../types';

interface PlayerSettingsMenuProps {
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
  onSelectTab: (tab: PlayerSettingsTab) => void;
  onSelectSpeed: (speed: number) => void;
  onSelectQuality: (qualityId: string) => void;
  onSelectSubtitle: (lang: SubtitleLang) => void;
  onUpdateSubtitleAppearance: (patch: Partial<SubtitleAppearance>) => void;
  onSelectAudio: (audioId: string) => void;
  onClose: () => void;
}

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export const PlayerSettingsMenu: React.FC<PlayerSettingsMenuProps> = ({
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
  onSelectTab,
  onSelectSpeed,
  onSelectQuality,
  onSelectSubtitle,
  onUpdateSubtitleAppearance,
  onSelectAudio,
  onClose,
}) => {
  if (!activePopover) return null;

  const copy = PLAYER_COPY[language];
  const resolvedTab: PlayerSettingsTab =
    activePopover === 'subtitles'
      ? 'subtitles'
      : activePopover === 'audio'
      ? 'audio'
      : activePopover === 'quality'
      ? 'quality'
      : activeTab;

  const tabs: { id: PlayerSettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'speed', label: copy.speed, icon: <Gauge className="h-3.5 w-3.5" aria-hidden="true" /> },
    {
      id: 'quality',
      label: copy.quality,
      icon: <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      id: 'subtitles',
      label: copy.subtitles,
      icon: <Captions className="h-3.5 w-3.5" aria-hidden="true" />,
    },
    {
      id: 'audio',
      label: copy.audio,
      icon: <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />,
    },
  ];

  const availableQualityCount = qualities.filter((q) => q.available && !q.isAuto).length;
  const availableAudioCount = audioTracks.filter((a) => a.available).length;

  return (
    <div
      role="dialog"
      aria-label={copy.settings}
      onClick={(e) => e.stopPropagation()}
      className="fenzo-player-glass absolute bottom-20 end-3 sm:end-6 z-40 w-[calc(100vw-24px)] max-w-[360px] rounded-2xl p-3.5 sm:p-4 max-h-[65vh] overflow-y-auto no-scrollbar"
    >
      {/* Header + Close */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#12366A]/80">
        <span className="text-xs font-semibold tracking-wide text-[#FFD000]">
          {tabs.find((t) => t.id === resolvedTab)?.label || copy.settings}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label={copy.close}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-[#A9B6CA] hover:bg-[#12366A]/70 hover:text-[#F8FAFC] transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Section Tabs (shown in unified settings mode or quick switching) */}
      <div className="mt-2.5 grid grid-cols-4 gap-1 rounded-xl bg-[#050B16]/80 p-1 ring-1 ring-[#12366A]/80">
        {tabs.map((tab) => {
          const active = resolvedTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              title={tab.label}
              aria-label={tab.label}
              className={`flex flex-col items-center justify-center gap-1 rounded-lg py-1.5 px-1 text-[10px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#FFD000] text-[#081A38] font-semibold'
                  : 'text-[#A9B6CA] hover:text-[#F8FAFC] hover:bg-[#12366A]/50'
              }`}
            >
              {tab.icon}
              <span className="truncate max-w-full">{tab.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>

      {/* Panel Body */}
      <div className="mt-3">
        {resolvedTab === 'speed' && (
          <div className="grid grid-cols-3 gap-1.5">
            {SPEED_OPTIONS.map((spd) => {
              const selected = playbackSpeed === spd;
              return (
                <button
                  key={spd}
                  type="button"
                  onClick={() => onSelectSpeed(spd)}
                  className={`flex items-center justify-center min-h-[40px] rounded-xl text-xs font-mono-tabular font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#FFD000] text-[#081A38]'
                      : 'bg-[#081A38]/80 text-[#F8FAFC] hover:bg-[#12366A] ring-1 ring-[#12366A]'
                  }`}
                >
                  {spd}x
                </button>
              );
            })}
          </div>
        )}

        {resolvedTab === 'quality' && (
          <div className="space-y-2">
            {qualities.map((q) => {
              const selected = selectedQualityId === q.id;
              return (
                <button
                  key={q.id}
                  type="button"
                  disabled={!q.available}
                  onClick={() => onSelectQuality(q.id)}
                  className={`flex w-full items-center justify-between gap-3 min-h-[42px] rounded-xl px-3.5 py-2 text-xs transition-colors ${
                    !q.available
                      ? 'bg-[#050B16]/50 text-[#A9B6CA]/45 cursor-not-allowed'
                      : selected
                      ? 'bg-[#FFD000] text-[#081A38] font-bold cursor-pointer'
                      : 'bg-[#081A38]/75 text-[#F8FAFC] hover:bg-[#12366A] ring-1 ring-[#12366A] cursor-pointer'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span>{q.label}</span>
                    <span
                      className={`text-[11px] font-mono-tabular ${
                        selected ? 'text-[#081A38]/80' : 'text-[#A9B6CA]'
                      }`}
                    >
                      {q.resolution}
                    </span>
                  </div>
                  {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}

            {availableQualityCount <= 1 && (
              <p className="px-1 pt-1 text-[11px] text-[#A9B6CA] leading-relaxed">
                {copy.singleQualityNote}
              </p>
            )}
          </div>
        )}

        {resolvedTab === 'subtitles' && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              {subtitles.map((track) => {
                const selected = selectedSubtitleLang === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    disabled={!track.available}
                    onClick={() => onSelectSubtitle(track.id)}
                    className={`flex w-full items-center justify-between min-h-[40px] rounded-xl px-3.5 py-2 text-xs transition-colors ${
                      !track.available
                        ? 'bg-[#050B16]/50 text-[#A9B6CA]/45 cursor-not-allowed'
                        : selected
                        ? 'bg-[#FFD000] text-[#081A38] font-bold cursor-pointer'
                        : 'bg-[#081A38]/75 text-[#F8FAFC] hover:bg-[#12366A] ring-1 ring-[#12366A] cursor-pointer'
                    }`}
                  >
                    <span>{tText(track.label, language)}</span>
                    {selected ? (
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : !track.available ? (
                      <span className="text-[11px]">{copy.unavailableOption}</span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Subtitle Appearance Controls */}
            {selectedSubtitleLang !== 'off' && (
              <div className="pt-2.5 border-t border-[#12366A]/80 space-y-2.5">
                <div>
                  <p className="text-[11px] font-medium text-[#A9B6CA] mb-1.5">
                    {copy.subtitleSizeLabel}
                  </p>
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
                        className={`min-h-[34px] rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                          subtitleAppearance.size === opt.id
                            ? 'bg-[#12366A] text-[#FFD000] ring-1 ring-[#FFD000]/55'
                            : 'bg-[#050B16]/75 text-[#A9B6CA] hover:text-[#F8FAFC]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-[#A9B6CA] mb-1.5">
                    {copy.subtitleBgLabel}
                  </p>
                  <div className="grid grid-cols-3 gap-1">
                    {(
                      [
                        { id: 'transparent', label: copy.subtitleBgTransparent },
                        { id: 'soft', label: copy.subtitleBgSoft },
                        { id: 'cinema', label: copy.subtitleBgCinema },
                      ] as { id: SubtitleAppearance['backdropOpacity']; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSubtitleAppearance({ backdropOpacity: opt.id })}
                        className={`min-h-[34px] rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                          subtitleAppearance.backdropOpacity === opt.id
                            ? 'bg-[#12366A] text-[#FFD000] ring-1 ring-[#FFD000]/55'
                            : 'bg-[#050B16]/75 text-[#A9B6CA] hover:text-[#F8FAFC]'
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
        )}

        {resolvedTab === 'audio' && (
          <div className="space-y-2">
            {audioTracks.map((track) => {
              const selected = selectedAudioId === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  disabled={!track.available}
                  onClick={() => onSelectAudio(track.id)}
                  className={`flex w-full items-center justify-between gap-3 min-h-[42px] rounded-xl px-3.5 py-2 text-xs transition-colors ${
                    !track.available
                      ? 'bg-[#050B16]/50 text-[#A9B6CA]/45 cursor-not-allowed'
                      : selected
                      ? 'bg-[#FFD000] text-[#081A38] font-bold cursor-pointer'
                      : 'bg-[#081A38]/75 text-[#F8FAFC] hover:bg-[#12366A] ring-1 ring-[#12366A] cursor-pointer'
                  }`}
                >
                  <div className="text-start">
                    <div>{tText(track.label, language)}</div>
                    {track.channelNote && (
                      <div
                        className={`text-[10px] font-mono-tabular ${
                          selected ? 'text-[#081A38]/80' : 'text-[#A9B6CA]'
                        }`}
                      >
                        {track.channelNote}
                      </div>
                    )}
                  </div>
                  {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}

            {availableAudioCount <= 1 && (
              <p className="px-1 pt-1 text-[11px] text-[#A9B6CA] leading-relaxed">
                {copy.singleAudioNote}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
