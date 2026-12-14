import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Film } from 'lucide-react';
import { GenreId, isRtlLanguage, Language, tText } from '../../../types/streaming';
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
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;

  const { cardRef, canHoverDesktop, isHovered, glareX, glareY, rotateX, rotateY, bind } =
    useInteractivePlanCard({ tiltStrength: 2.4, parallaxStrength: 4 });

  const [imgFailed, setImgFailed] = useState(false);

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
        <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#111416]">
          {artwork && !imgFailed ? (
            <img
              src={artwork}
              alt={title}
              loading={index < 6 ? 'eager' : 'lazy'}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={`h-full w-full object-cover opacity-75 transition-transform duration-700 ease-out group-hover:scale-[1.09] ${mood.imageFilterClass}`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#181C1E] text-[#92999A]">
              <Film className="h-8 w-8 opacity-45" />
            </div>
          )}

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
          <span className="font-mono-tabular text-[11px] font-bold text-[#92999A]/80 group-hover:text-[#F5F7F5] transition-colors">
            {String(index + 1).padStart(2, '0')}
          </span>

          <span
            className={`font-mono-tabular text-xs font-extrabold transition-all duration-200 ${
              isSelected
                ? 'text-[#70E000]'
                : 'text-[#F5F7F5]/85 group-hover:text-[#70E000] group-hover:scale-105'
            }`}
          >
            {genre.count} {countLabel}
          </span>
        </div>

        {/* Bottom Typography: Smooth Title Reveal & Hover Action */}
        <div className="relative z-10 mt-auto pt-8 space-y-1.5">
          <h3 className="text-lg sm:text-xl font-black tracking-tight text-[#F5F7F5] transition-transform duration-300 group-hover:-translate-y-1 text-balance">
            {title}
          </h3>

          {featuredSpan && subtitle && (
            <p className="text-xs text-[#F5F7F5]/78 line-clamp-2 max-w-md leading-relaxed">
              {subtitle}
            </p>
          )}

          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#92999A] opacity-85 group-hover:opacity-100 group-hover:text-[#70E000] transition-all duration-200">
            <span>{editorialCopy.exploreAction}</span>
            <DirectionalArrow
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
          </div>
        </div>
      </button>
    </motion.div>
  );
};
