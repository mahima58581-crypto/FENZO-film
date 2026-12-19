import React from 'react';
import { motion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { MediaImage } from '../../../components/MediaImage';

interface SpotlightCategoryTileProps {
  title: string;
  count: number;
  countLabel: string;
  language: string;
  isSelected: boolean;
  artwork: string | null;
  isEmblemArtwork?: boolean;
  index: number;
  onClick: () => void;
  onHoverImage?: () => void;
}

export const SpotlightCategoryTile: React.FC<SpotlightCategoryTileProps> = ({
  title,
  count,
  countLabel,
  isSelected,
  artwork,
  index,
  onClick,
  onHoverImage,
}) => {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      onMouseEnter={onHoverImage}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.02, 0.2), ease: [0.16, 1, 0.3, 1] }}
      aria-pressed={isSelected}
      className={`fenzo-surface-interactive group relative flex flex-col justify-end overflow-hidden rounded-2xl min-h-[160px] sm:min-h-[178px] text-start transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] p-4 sm:p-5 ${
        isSelected
          ? 'ring-2 ring-[#70E000] border-transparent shadow-[0_16px_40px_rgba(112,224,0,0.22)]'
          : 'border border-[#9D9FA8]/25 hover:border-[#9D9FA8]/60 shadow-[0_12px_28px_rgba(16,17,20,0.7)]'
      }`}
    >
      {/* Background artwork */}
      <div className="absolute inset-0 overflow-hidden bg-[#F4F6F5] dark:bg-[#101114]">
        {artwork ? (
          <MediaImage
            src={artwork}
            alt={title}
            className="h-full w-full object-cover opacity-60 transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-white dark:bg-[#191A1F] text-[#555E58] dark:text-[#9D9FA8]">
            <AppIcon name="nav.movies" size={32} className="opacity-40" />
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#101114] via-[#101114]/75 to-[#191A1F]/30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#70E000]/0 group-hover:bg-[#70E000]/[0.03] transition-colors duration-300"
        />
      </div>

      {/* Content Layer */}
      <div className="relative z-10 flex flex-col justify-end">
        <span className="text-[11px] font-mono-tabular font-semibold tracking-wider uppercase text-[#2D6200] dark:text-[#70E000] mb-1">
          {count} {countLabel}
        </span>
        <h3 className="text-base sm:text-lg font-bold tracking-tight text-[#141815] dark:text-[#F5F5F7] group-hover:text-white transition-colors">
          {title}
        </h3>
      </div>
    </motion.button>
  );
};
