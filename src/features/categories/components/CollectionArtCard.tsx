import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Film } from 'lucide-react';
import { isRtlLanguage, Language, tText } from '../../../types/streaming';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import { MediaImage } from '../../../components/MediaImage';
import { useInteractivePlanCard } from '../../membership/components/plans/useInteractivePlanCard';
import { CategoryDefinition } from '../models/categoryModel';
import {
  COLLECTION_MOODS,
  COLLECTIONS_EDITORIAL_COPY,
  DEFAULT_COLLECTION_MOOD,
} from '../utils/collectionsArtDirection';

interface CollectionArtCardProps {
  collection: CategoryDefinition;
  language: Language;
  artwork: string | null;
  countLabel: string;
  variant: 'flagship' | 'tall' | 'editorial';
  isSelected: boolean;
  index: number;
  onSelect: () => void;
  onHoverBackdrop?: () => void;
}

export const CollectionArtCard: React.FC<CollectionArtCardProps> = ({
  collection,
  language,
  artwork,
  countLabel,
  variant,
  isSelected,
  index,
  onSelect,
  onHoverBackdrop,
}) => {
  const editorialCopy = COLLECTIONS_EDITORIAL_COPY[language];
  const prefersReducedMotion = useReducedMotion();
  const isRtl = isRtlLanguage(language);
  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight;

  const { cardRef, canHoverDesktop, isHovered, glareX, glareY, rotateX, rotateY, bind } =
    useInteractivePlanCard({ tiltStrength: 2.1, parallaxStrength: 4 });

  const [imgFailed, setImgFailed] = useState(false);

  const mood = COLLECTION_MOODS[collection.id] ?? DEFAULT_COLLECTION_MOOD;
  const title = tText(collection.title, language);
  const kicker = tText(collection.kicker, language);
  const description = tText(collection.description, language);

  const minHeightClass =
    variant === 'flagship'
      ? 'min-h-[290px] sm:min-h-[340px]'
      : variant === 'tall'
        ? 'min-h-[260px] sm:min-h-[340px]'
        : 'min-h-[210px] sm:min-h-[228px]';

  const previewPosters = collection.items.slice(0, 3);
  const tiltTransform =
    canHoverDesktop && isHovered && !prefersReducedMotion
      ? `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -3px, 0)`
      : undefined;

  return (
    <motion.div
      ref={cardRef}
      {...bind}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.36,
        delay: Math.min(index * 0.04, 0.22),
        ease: [0.16, 1, 0.3, 1],
      }}
      className={
        variant === 'flagship'
          ? 'lg:col-span-6'
          : variant === 'tall'
            ? 'lg:col-span-3'
            : ''
      }
    >
      <button
        type="button"
        onClick={onSelect}
        onMouseEnter={onHoverBackdrop}
        aria-pressed={isSelected}
        style={{
          ...(isSelected
            ? { borderColor: '#70E000', boxShadow: '0 22px 54px -14px rgba(112,224,0,0.34)' }
            : { borderColor: isHovered ? '#70E000' : mood.accentRim }),
          ...(tiltTransform ? { transform: tiltTransform } : {}),
        }}
        className={`fenzo-collections-card fenzo-collections-sweep group relative flex w-full flex-col justify-between rounded-[20px] p-5 sm:p-6 text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#70E000] ${minHeightClass}`}
      >
        {/* Background Artwork + Atmospheric Mood Grading */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#111416]">
          {artwork && !imgFailed ? (
            <img
              src={artwork}
              alt={title}
              loading={index < 4 ? 'eager' : 'lazy'}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={`h-full w-full object-cover opacity-72 transition-transform duration-700 ease-out group-hover:scale-[1.07] ${mood.imageFilterClass}`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#181C1E] text-[#92999A]">
              <Film className="h-9 w-9 opacity-45" />
            </div>
          )}

          {/* Collection-Specific Atmospheric Gradient */}
          <div
            aria-hidden="true"
            className="absolute inset-0 transition-opacity duration-300"
            style={{ background: isHovered ? mood.hoverTintGradient : mood.tintGradient }}
          />

          {/* Cursor-Following Subtle Spotlight */}
          {canHoverDesktop && (
            <div
              aria-hidden="true"
              className="absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: isHovered ? 1 : 0,
                background: `radial-gradient(circle 260px at ${glareX}% ${glareY}%, rgba(112, 224, 0, 0.14), transparent 70%)`,
              }}
            />
          )}
        </div>

        {/* Top Editorial Row: Kicker + Optional Flagship Brand Mark & Title Count */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {variant === 'flagship' && <FenzoWordmark variant="icon" size="sm" />}
            <span className="text-[11px] font-bold tracking-wide text-[#70E000] truncate">
              {kicker}
            </span>
          </div>

          <span className="shrink-0 font-mono-tabular text-xs font-extrabold text-[#F5F7F5]/90 group-hover:text-[#70E000] transition-colors">
            {collection.count} {countLabel}
          </span>
        </div>

        {/* Bottom Editorial Copy + Flagship Mini Poster Previews */}
        <div className="relative z-10 mt-auto pt-8 flex items-end justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-1.5">
            <h3
              className={`font-black tracking-tight text-[#F5F7F5] transition-transform duration-300 group-hover:-translate-y-0.5 text-balance ${
                variant === 'flagship'
                  ? 'text-2xl sm:text-3xl'
                  : variant === 'tall'
                    ? 'text-xl sm:text-2xl'
                    : 'text-lg sm:text-xl'
              }`}
            >
              {title}
            </h3>

            {(variant === 'flagship' || variant === 'tall') && description && (
              <p className="text-xs sm:text-sm text-[#F5F7F5]/80 leading-relaxed line-clamp-2 max-w-lg">
                {description}
              </p>
            )}

            <div className="pt-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#92999A] group-hover:text-[#70E000] transition-colors">
              <span>{editorialCopy.exploreAction}</span>
              <DirectionalArrow
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Mini Stacked Title Thumbnails on Flagship Card */}
          {variant === 'flagship' && previewPosters.length > 0 && (
            <div className="hidden sm:flex items-center -space-x-2.5 rtl:space-x-reverse shrink-0">
              {previewPosters.map((item) => (
                <div
                  key={item.id}
                  className="h-14 w-10 overflow-hidden rounded-[8px] border border-white/20 bg-[#0B0D0E] shadow-lg transition-transform duration-300 group-hover:translate-y-[-2px]"
                >
                  <MediaImage
                    src={item.poster}
                    alt={tText(item.title, language)}
                    className="h-full w-full [&_img]:object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </button>
    </motion.div>
  );
};
