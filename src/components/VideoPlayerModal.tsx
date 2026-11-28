import React from 'react';
import { Episode, Language, PlaybackSession, UserPreferences } from '../types/streaming';
import { FenzoCinematicPlayer } from '../features/player/components/FenzoCinematicPlayer';

interface VideoPlayerModalProps {
  session: PlaybackSession;
  language: Language;
  preferences: UserPreferences;
  onClose: () => void;
  onSaveProgress: (
    mediaId: string,
    positionSec: number,
    durationSec: number,
    episodeId?: string,
    seasonNumber?: number
  ) => void;
  onSelectEpisode: (episode: Episode, seasonNumber: number) => void;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = (props) => {
  return <FenzoCinematicPlayer {...props} />;
};
