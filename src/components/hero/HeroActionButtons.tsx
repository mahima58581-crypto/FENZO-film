import React from 'react';
import { AppIcon } from '../icons';
import { Language } from '../../types/streaming';
import { Button } from '../ui/Button';
import { HERO_COPY } from './heroScheduleData';

interface HeroActionButtonsProps {
  language: Language;
  onWatchOnline: () => void;
  onViewDetails?: () => void;
}

export const HeroActionButtons: React.FC<HeroActionButtonsProps> = ({
  language,
  onWatchOnline,
}) => {
  const copy = HERO_COPY[language];

  return (
    <div className="flex flex-wrap items-center gap-3 pt-1">
      {/* Primary Action: تماشای آنلاین */}
      <Button
        variant="primary"
        size="md"
        onClick={onWatchOnline}
        icon={
          <AppIcon
            name="media.play"
            size="sm"
            filled
            className="text-[#080A09] shrink-0 transition-transform duration-200 group-hover:scale-110"
          />
        }
      >
        <span className="whitespace-nowrap font-bold">{copy.watchOnline}</span>
      </Button>
    </div>
  );
};

