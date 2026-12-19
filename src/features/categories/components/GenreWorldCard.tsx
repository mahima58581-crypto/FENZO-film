import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../../../components/icons';
import { GenreId, isRtlLanguage, Language, tText } from '../../../types/streaming';
import { MediaImage } from '../../../components/MediaImage';
import { useInteractivePlanCard } from '../../membership/components/plans/useInteractivePlanCard';
import { CategoryDefinition } from '../models/categoryModel';
import {
  COLLECTIONS_EDITORIAL_COPY,
  DEFAULT_COLLECTION_MOOD,
  GENRE_MOODS,
} from '../utils/collectionsArtDirection';

interface GenreWorldCardProps {
  genre: CategoryDefinition;
  language: Language;
  artwork: string | null;
  countLabel: string;
  isSelected: boolean;
  index: number;
  featuredSpan?: boolean;
  onSelect: () => void;
  onHoverBackdrop?: () => void;
}

export const GenreWorldCard: React.FC<GenreWorldCardProps> = ({
  genre,
  language,
  artwork,
  countLabel,
  isSelected,
  index,
  featuredSpan = false,
  onSelect,
  onHoverBackdrop,
}) => {
  const editorialCopy = COLLECTIONS_EDITORIAL_COPY[language];
  const prefersReducedMotion = useReducedMotion();
  const isRtl = isRtlLanguage(language);

  const { cardRef, canHoverDesktop, isHovered, glareX, glareY, rotateX, rotateY, bind } =
    useInteractivePlanCard({ tiltStrength: 2.4, parallaxStrength: 4 });

  const genreId = (genre.genreId ?? genre.id) as GenreId;
  const mood = GENRE_MOODS[genreId] ?? DEFAULT_COLLECTION_MOOD;
  const title = tText(genre.title, language);
  const subtitle = tText(genre.description, language);
  const tiltTransform =
    canHoverDesktop && isHovered && !prefersReducedMotion
      ? `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -3px, 0)`
      : undefined;

  return (
    <motion.div
      ref={cardRef}
      {...bind}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.34,
        delay: Math.min(index * 0.025, 0.2),
        ease: [0.16, 1, 0.3, 1],
      }}
      className={featuredSpan ? 'sm:col-span-2 lg:col-span-2' : ''}
    >
      <button
        type="button"
        onClick={onSelect}
        onMouseEnter={onHoverBackdrop}
        aria-pressed={isSelected}
        style={{
          ...(isSelected
            ? { borderColor: '#70E000', boxShadow: '0 20px 50px -14px rgba(112,224,0,0.34)' }
            : { borderColor: isHovered ? '#70E000' : mood.accentRim }),
          ...(tiltTransform ? { transform: tiltTransform } : {}),
        }}
        className={`fenzo-collections-card fenzo-collections-sweep group relative flex w-full flex-col justify-between overflow-hidden rounded-[20px] p-5 text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] ${
          featuredSpan ? 'min-h-[218px] sm:min-h-[236px]' : 'min-h-[196px] sm:min-h-[214px]'
        }`}
      >
        {/* Background Cinema Frame + Subtle Zoom on Hover */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#F4F6F5] dark:bg-[#111416]">
          <MediaImage
            src={artwork || ''}
            alt={title}
            contentId={`genre:${genre.id}`}
            titleFallback={title}
            loading={index < 6 ? 'eager' : 'lazy'}
            className="h-full w-full opacity-75"
            imgClassName={`transition-transform duration-700 ease-out group-hover:scale-[1.09] ${mood.imageFilterClass}`}
          />

          {/* Genre Atmospheric Gradient Overlay */}
          <div
            aria-hidden="true"
            className="absolute inset-0 transition-opacity duration-300"
            style={{ background: isHovered ? mood.hoverTintGradient : mood.tintGradient }}
          />

          {/* Top Emerald Accent Hairline revealed cleanly on hover */}
          <div
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#70E000] to-transparent transition-opacity duration-300 ${
              isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          />

          {/* Desktop Cursor-Following Radial Spotlight */}
          {canHoverDesktop && (
            <div
              aria-hidden="true"
              className="absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: isHovered ? 1 : 0,
                background: `radial-gradient(circle 220px at ${glareX}% ${glareY}%, rgba(112, 224, 0, 0.14), transparent 72%)`,
              }}
            />
          )}
        </div>

        {/* Top Bar: Prominent Count Readout & Subtle Index */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="font-mono-tabular text-[11px] font-bold text-[#555E58]/80 dark:text-[#92999A]/80 group-hover:text-[#141815] dark:group-hover:text-[#F5F7F5] transition-colors">
            {String(index + 1).padStart(2, '0')}
          </span>

          <span
            className={`font-mono-tabular text-xs font-extrabold transition-all duration-200 ${
              isSelected
                ? 'text-[#2D6200] dark:text-[#70E000]'
                : 'text-[#141815]/85 dark:text-[#F5F7F5]/85 group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] group-hover:scale-105'
            }`}
          >
            {genre.count} {countLabel}
          </span>
        </div>

        {/* Bottom Typography: Smooth Title Reveal & Hover Action */}
        <div className="relative z-10 mt-auto pt-8 space-y-1.5">
          <h3 className="text-lg sm:text-xl font-black tracking-tight text-[#141815] dark:text-[#F5F7F5] transition-transform duration-300 group-hover:-translate-y-1 text-balance">
            {title}
          </h3>

          {featuredSpan && subtitle && (
            <p className="text-xs text-[#141815]/78 dark:text-[#F5F7F5]/78 line-clamp-2 max-w-md leading-relaxed">
              {subtitle}
            </p>
          )}

          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#555E58] dark:text-[#92999A] opacity-85 group-hover:opacity-100 group-hover:text-[#2D6200] dark:group-hover:text-[#70E000] transition-all duration-200">
            <span>{editorialCopy.exploreAction}</span>
            <AppIcon
              name={isRtl ? 'ui.back' : 'ui.forward'}
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
            />
          </div>
        </div>
      </button>
    </motion.div>
  );
};
