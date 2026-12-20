import React, { useId } from 'react';
import { AppIcon } from '../icons';
import { FENZO_LOGO_SRC } from '../FenzoWordmark';
import { Language } from '../../types/streaming';
import './fenzo-hexagon-loader.css';

export type FenzoLoaderVariant =
  | 'hexagon'
  | 'double'
  | 'neon'
  | 'shield'
  | 'rotating';

export type FenzoLoaderSize =
  | 'xs'
  | 'sm'
  | 'small'
  | 'md'
  | 'medium'
  | 'lg'
  | 'large'
  | 'xl';

export type FenzoLoaderSpeed = 'slow' | 'normal' | 'fast' | number;

export interface FenzoHexagonVariantProps {
  /** Loader visual size token */
  size?: FenzoLoaderSize;
  /** Real progress 0..100 or null for indeterminate perimeter travel */
  progress?: number | null;
  /** Optional text beneath loader (defaults to 'LOADING' on md/lg/xl) */
  label?: string;
  /** Explicitly toggle LOADING caption */
  showLabel?: boolean;
  /** Explicitly toggle animated green dot strip */
  showDots?: boolean;
  /** Animation speed preset or multiplier */
  speed?: FenzoLoaderSpeed;
  /** Language for RTL/localized label awareness */
  language?: Language;
  /** Render percentage readout when numeric progress is passed */
  showPercentage?: boolean;
  /** Custom accessible status label */
  ariaLabel?: string;
  className?: string;
}

export interface FenzoLoaderProps extends FenzoHexagonVariantProps {
  /** Visual variant matching FENZO's 5 approved hexagonal HUD designs */
  variant?: FenzoLoaderVariant;
  /** Renders inside a dedicated #080B09 fullscreen cinema stage */
  fullscreen?: boolean;
  /** Error state (stops infinite loading and exposes retry) */
  hasError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  onContinue?: () => void;
  continueLabel?: string;
}

export interface FenzoFullScreenLoaderProps extends Omit<FenzoLoaderProps, 'fullscreen'> {
  visible?: boolean;
}

type NormalizedSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

function normalizeSize(size: FenzoLoaderSize = 'md'): NormalizedSize {
  switch (size) {
    case 'xs':
      return 'xs';
    case 'sm':
    case 'small':
      return 'sm';
    case 'lg':
    case 'large':
      return 'lg';
    case 'xl':
      return 'xl';
    case 'md':
    case 'medium':
    default:
      return 'md';
  }
}

const SIZE_PX: Record<NormalizedSize, number> = {
  xs: 18,
  sm: 42,
  md: 78,
  lg: 116,
  xl: 152,
};

function resolveSpeedScale(speed: FenzoLoaderSpeed = 'normal'): number {
  if (typeof speed === 'number' && Number.isFinite(speed) && speed > 0) {
    return Math.max(0.35, Math.min(2.5, speed));
  }
  switch (speed) {
    case 'slow':
      return 0.72;
    case 'fast':
      return 1.38;
    case 'normal':
    default:
      return 1;
  }
}

function getDotCount(variant: FenzoLoaderVariant): number {
  switch (variant) {
    case 'hexagon':
      return 3;
    case 'double':
      return 4;
    case 'neon':
      return 5;
    case 'shield':
      return 4;
    case 'rotating':
      return 3;
  }
}

// Crisp flat-vertex (point-top) regular hexagon points around center (60, 60)
function hexPoints(radius: number, cx = 60, cy = 60): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = ((i * 60 - 90) * Math.PI) / 180;
    const x = (cx + radius * Math.cos(angle)).toFixed(2);
    const y = (cy + radius * Math.sin(angle)).toFixed(2);
    pts.push(`${x},${y}`);
  }
  return pts.join(' ');
}

function hexPathD(radius: number, cx = 60, cy = 60): string {
  const coords: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = ((i * 60 - 90) * Math.PI) / 180;
    const x = (cx + radius * Math.cos(angle)).toFixed(2);
    const y = (cy + radius * Math.sin(angle)).toFixed(2);
    coords.push(`${i === 0 ? 'M' : 'L'}${x} ${y}`);
  }
  return `${coords.join(' ')} Z`;
}

interface HexStageShellProps extends FenzoHexagonVariantProps {
  variant: FenzoLoaderVariant;
  renderSvg: (ids: {
    metalBezelId: string;
    darkCoreId: string;
    neonBeamId: string;
    glowFilterId: string;
    specRimId: string;
  }) => React.ReactNode;
}

const HexStageShell: React.FC<HexStageShellProps> = ({
  variant,
  size = 'md',
  progress = null,
  label,
  showLabel,
  showDots,
  speed = 'normal',
  showPercentage = false,
  ariaLabel,
  className = '',
  renderSvg,
}) => {
  const uid = useId().replace(/:/g, '');
  const normSize = normalizeSize(size);
  const px = SIZE_PX[normSize];
  const speedScale = resolveSpeedScale(speed);

  const hasProgress =
    typeof progress === 'number' && Number.isFinite(progress) && progress >= 0;
  const clampedProgress = hasProgress
    ? Math.max(0, Math.min(100, Math.round(progress)))
    : 0;

  const isMicro = normSize === 'xs' || normSize === 'sm';
  const shouldShowLabel = showLabel ?? !isMicro;
  const shouldShowDots = showDots ?? shouldShowLabel;
  const dotCount = getDotCount(variant);

  const displayLabel = label !== undefined ? label : 'LOADING';
  const isDefaultEnLabel = displayLabel.trim().toUpperCase() === 'LOADING';

  const metalBezelId = `fhl-metal-${uid}`;
  const darkCoreId = `fhl-core-${uid}`;
  const neonBeamId = `fhl-neon-${uid}`;
  const glowFilterId = `fhl-glow-${uid}`;
  const specRimId = `fhl-spec-${uid}`;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={ariaLabel || (displayLabel || 'Loading')}
      data-variant={variant}
      data-size={normSize}
      style={{ '--fhl-speed': String(speedScale) } as React.CSSProperties}
      className={`fenzo-hex-root ${className}`}
    >
      <div
        className="fenzo-hex-stage"
        style={{ width: `${px}px`, height: `${px}px` }}
      >
        {!isMicro && <span aria-hidden="true" className="fenzo-hex-ambient-glow" />}

        {renderSvg({
          metalBezelId,
          darkCoreId,
          neonBeamId,
          glowFilterId,
          specRimId,
        })}

        {/* Central Supplied Triangular FENZO Asset — Strictly Stationary & Unrotated */}
        <div className="fenzo-hex-logo-wrap" aria-hidden="true">
          <img
            src={FENZO_LOGO_SRC}
            alt=""
            decoding="async"
            draggable={false}
            className="fenzo-hex-logo-img"
          />
        </div>
      </div>

      {(shouldShowLabel || shouldShowDots) && (
        <div className="fenzo-hex-hud">
          {!isMicro && <span aria-hidden="true" className="fenzo-hex-horizon" />}
          {shouldShowLabel && displayLabel && (
            <span
              dir={isDefaultEnLabel ? 'ltr' : undefined}
              data-localized={!isDefaultEnLabel ? 'true' : undefined}
              className="fenzo-hex-label"
            >
              {displayLabel}
            </span>
          )}
          {shouldShowDots && (
            <div aria-hidden="true" className="fenzo-hex-dots">
              {Array.from({ length: dotCount }).map((_, idx) => (
                <span
                  key={idx}
                  className="fenzo-hex-dot"
                  style={{ animationDelay: `${idx * 170}ms` }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {hasProgress && !isMicro && (
        <div className="fenzo-hex-progress-wrap" dir="ltr">
          <div className="fenzo-hex-progress-track">
            <div
              className="fenzo-hex-progress-fill"
              style={{ width: `${Math.max(2, clampedProgress)}%` }}
            />
          </div>
          {showPercentage && (
            <span className="fenzo-hex-progress-value">
              {String(clampedProgress).padStart(2, '0')}%
            </span>
          )}
        </div>
      )}
    </div>
  );
};

/* ==========================================================================
   1. MINIMAL HEXAGON (Attachment #1)
   Sleek dark metallic chamfered hexagon + traveling #70E000 perimeter beams.
   ========================================================================== */
export const FenzoHexagonLoader: React.FC<FenzoHexagonVariantProps> = React.memo(
  (props) => (
    <HexStageShell
      {...props}
      variant="hexagon"
      renderSvg={({ metalBezelId, darkCoreId, neonBeamId, glowFilterId, specRimId }) => (
        <svg viewBox="0 0 120 120" className="fenzo-hex-svg" aria-hidden="true">
          <defs>
            <linearGradient id={metalBezelId} x1="12%" y1="8%" x2="88%" y2="92%">
              <stop offset="0%" stopColor="#3B473D" />
              <stop offset="35%" stopColor="#202820" />
              <stop offset="70%" stopColor="#111713" />
              <stop offset="100%" stopColor="#2E3A30" />
            </linearGradient>
            <radialGradient id={darkCoreId} cx="50%" cy="46%" r="58%">
              <stop offset="0%" stopColor="#111713" />
              <stop offset="75%" stopColor="#080B09" />
              <stop offset="100%" stopColor="#050706" />
            </radialGradient>
            <linearGradient id={specRimId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A0AAA2" stopOpacity="0.48" />
              <stop offset="50%" stopColor="#202820" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#70E000" stopOpacity="0.32" />
            </linearGradient>
            <linearGradient id={neonBeamId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#70E000" stopOpacity="0.25" />
              <stop offset="50%" stopColor="#9BFF33" />
              <stop offset="100%" stopColor="#70E000" />
            </linearGradient>
            <filter id={glowFilterId} x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="2.1" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer Beveled Metallic Frame */}
          <polygon
            points={hexPoints(54)}
            fill={`url(#${darkCoreId})`}
            stroke={`url(#${metalBezelId})`}
            strokeWidth="4.6"
            strokeLinejoin="round"
          />
          <polygon
            points={hexPoints(49.5)}
            fill="none"
            stroke={`url(#${specRimId})`}
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
          <polygon
            points={hexPoints(43.5)}
            fill="#080B09"
            stroke="#202820"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Subtle Specular Metallic Bevel Sweep */}
          <polygon
            points={hexPoints(51.5)}
            fill="none"
            stroke="#F5F7F4"
            strokeOpacity="0.16"
            strokeWidth="1"
            strokeDasharray="18 82"
            pathLength={100}
            className="fhl-sheen"
          />

          {/* Traveling Neon Green Edge Light Segments */}
          <path
            d={hexPathD(54)}
            fill="none"
            stroke={`url(#${neonBeamId})`}
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeDasharray="16 34 14 36"
            pathLength={100}
            filter={`url(#${glowFilterId})`}
            className="fhl-beam-cw"
          />
          <path
            d={hexPathD(43.5)}
            fill="none"
            stroke="#70E000"
            strokeOpacity="0.52"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeDasharray="12 38"
            pathLength={100}
            className="fhl-beam-ccw"
          />
        </svg>
      )}
    />
  )
);
FenzoHexagonLoader.displayName = 'FenzoHexagonLoader';

/* ==========================================================================
   2. DOUBLE-LAYER HEXAGON (Attachment #2)
   Dual concentric metallic hexagonal rings with independent phase arcs.
   ========================================================================== */
export const FenzoDoubleLayerLoader: React.FC<FenzoHexagonVariantProps> = React.memo(
  (props) => (
    <HexStageShell
      {...props}
      variant="double"
      renderSvg={({ metalBezelId, darkCoreId, neonBeamId, glowFilterId, specRimId }) => (
        <svg viewBox="0 0 120 120" className="fenzo-hex-svg" aria-hidden="true">
          <defs>
            <linearGradient id={metalBezelId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#425045" />
              <stop offset="45%" stopColor="#202820" />
              <stop offset="100%" stopColor="#111713" />
            </linearGradient>
            <radialGradient id={darkCoreId} cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#111713" />
              <stop offset="85%" stopColor="#080B09" />
            </radialGradient>
            <linearGradient id={specRimId} x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#A0AAA2" stopOpacity="0.5" />
              <stop offset="60%" stopColor="#202820" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#70E000" stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id={neonBeamId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#70E000" />
              <stop offset="50%" stopColor="#A6FF4D" />
              <stop offset="100%" stopColor="#4FAD00" />
            </linearGradient>
            <filter id={glowFilterId} x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer Layer Ring */}
          <g className="fhl-layer-drift">
            <polygon
              points={hexPoints(55.5)}
              fill="none"
              stroke={`url(#${metalBezelId})`}
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
            <polygon
              points={hexPoints(55.5)}
              fill="none"
              stroke={`url(#${specRimId})`}
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
            <path
              d={hexPathD(55.5)}
              fill="none"
              stroke={`url(#${neonBeamId})`}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeDasharray="13 20 11 22 10 24"
              pathLength={100}
              filter={`url(#${glowFilterId})`}
              className="fhl-beam-cw"
            />
          </g>

          {/* Recessed Dark Inter-ring Gap + Inner Metallic Hexagon */}
          <polygon
            points={hexPoints(45)}
            fill={`url(#${darkCoreId})`}
            stroke={`url(#${metalBezelId})`}
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          <polygon
            points={hexPoints(41)}
            fill="#080B09"
            stroke="#273329"
            strokeWidth="1"
            strokeLinejoin="round"
          />

          {/* Independent Counter-Drifting Inner Neon Arc */}
          <path
            d={hexPathD(45)}
            fill="none"
            stroke="#70E000"
            strokeOpacity="0.86"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeDasharray="18 32"
            pathLength={100}
            filter={`url(#${glowFilterId})`}
            className="fhl-beam-ccw"
          />
        </svg>
      )}
    />
  )
);
FenzoDoubleLayerLoader.displayName = 'FenzoDoubleLayerLoader';

/* ==========================================================================
   3. NEON EDGE HEXAGON (Attachment #3)
   Multi-faceted architectural housing with razor-sharp sweeping neon beam.
   ========================================================================== */
export const FenzoNeonLoader: React.FC<FenzoHexagonVariantProps> = React.memo(
  (props) => (
    <HexStageShell
      {...props}
      variant="neon"
      renderSvg={({ metalBezelId, darkCoreId, neonBeamId, glowFilterId, specRimId }) => (
        <svg viewBox="0 0 120 120" className="fenzo-hex-svg" aria-hidden="true">
          <defs>
            <linearGradient id={metalBezelId} x1="0%" y1="15%" x2="100%" y2="85%">
              <stop offset="0%" stopColor="#323D34" />
              <stop offset="48%" stopColor="#1B231D" />
              <stop offset="100%" stopColor="#2A352C" />
            </linearGradient>
            <radialGradient id={darkCoreId} cx="50%" cy="50%" r="54%">
              <stop offset="0%" stopColor="#111713" />
              <stop offset="78%" stopColor="#080B09" />
            </radialGradient>
            <linearGradient id={specRimId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#70E000" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#A0AAA2" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#70E000" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id={neonBeamId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#4FAD00" stopOpacity="0.3" />
              <stop offset="45%" stopColor="#70E000" />
              <stop offset="85%" stopColor="#D6FF9E" />
              <stop offset="100%" stopColor="#70E000" />
            </linearGradient>
            <filter id={glowFilterId} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Faceted Outer Rim */}
          <polygon
            points={hexPoints(55)}
            fill={`url(#${darkCoreId})`}
            stroke={`url(#${metalBezelId})`}
            strokeWidth="5.2"
            strokeLinejoin="miter"
          />
          <polygon
            points={hexPoints(50.5)}
            fill="none"
            stroke={`url(#${specRimId})`}
            strokeWidth="0.95"
          />
          <polygon
            points={hexPoints(44)}
            fill="#080B09"
            stroke="#202820"
            strokeWidth="1.5"
          />

          {/* Base Controlled Green Underglow */}
          <path
            d={hexPathD(55)}
            fill="none"
            stroke="#70E000"
            strokeOpacity="0.24"
            strokeWidth="1.4"
          />

          {/* Razor-Sharp Sweeping Neon Edge Highlight */}
          <path
            d={hexPathD(55)}
            fill="none"
            stroke={`url(#${neonBeamId})`}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="24 26"
            pathLength={100}
            filter={`url(#${glowFilterId})`}
            className="fhl-beam-neon"
          />
          <path
            d={hexPathD(44)}
            fill="none"
            stroke="#70E000"
            strokeOpacity="0.72"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeDasharray="14 36"
            pathLength={100}
            filter={`url(#${glowFilterId})`}
            className="fhl-beam-ccw"
          />
        </svg>
      )}
    />
  )
);
FenzoNeonLoader.displayName = 'FenzoNeonLoader';

/* ==========================================================================
   4. CINEMATIC SHIELD (Attachment #4)
   Heavy sculpted metallic armor bracket plates + recessed neon edge vents.
   ========================================================================== */
export const FenzoShieldLoader: React.FC<FenzoHexagonVariantProps> = React.memo(
  (props) => (
    <HexStageShell
      {...props}
      variant="shield"
      renderSvg={({ metalBezelId, darkCoreId, neonBeamId, glowFilterId, specRimId }) => (
        <svg viewBox="0 0 120 120" className="fenzo-hex-svg" aria-hidden="true">
          <defs>
            <linearGradient id={metalBezelId} x1="15%" y1="5%" x2="85%" y2="95%">
              <stop offset="0%" stopColor="#465348" />
              <stop offset="40%" stopColor="#202820" />
              <stop offset="80%" stopColor="#111713" />
              <stop offset="100%" stopColor="#354036" />
            </linearGradient>
            <radialGradient id={darkCoreId} cx="50%" cy="48%" r="55%">
              <stop offset="0%" stopColor="#111713" />
              <stop offset="76%" stopColor="#080B09" />
            </radialGradient>
            <linearGradient id={specRimId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C4CEC6" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#202820" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#70E000" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id={neonBeamId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#70E000" />
              <stop offset="50%" stopColor="#B8FF66" />
              <stop offset="100%" stopColor="#4FAD00" />
            </linearGradient>
            <filter id={glowFilterId} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Heavy Recessed Shield Core */}
          <polygon
            points={hexPoints(51)}
            fill={`url(#${darkCoreId})`}
            stroke="#111713"
            strokeWidth="3"
            strokeLinejoin="round"
          />

          {/* Interlocking Sculpted Metallic Armor Brackets at Alternating Sides */}
          <path
            d={hexPathD(54.5)}
            fill="none"
            stroke={`url(#${metalBezelId})`}
            strokeWidth="7.5"
            strokeLinecap="butt"
            strokeDasharray="11.5 5.16"
            strokeDashoffset="5.7"
            pathLength={100}
          />
          <path
            d={hexPathD(54.5)}
            fill="none"
            stroke={`url(#${specRimId})`}
            strokeWidth="1.1"
            strokeDasharray="11.5 5.16"
            strokeDashoffset="5.7"
            pathLength={100}
          />

          {/* Recessed Neon Green Corner Vents (Alternating Controlled Glow) */}
          <path
            d={hexPathD(53)}
            fill="none"
            stroke={`url(#${neonBeamId})`}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="6 27.33"
            strokeDashoffset="3"
            pathLength={100}
            filter={`url(#${glowFilterId})`}
            className="fhl-vent-pulse-a"
          />
          <path
            d={hexPathD(53)}
            fill="none"
            stroke={`url(#${neonBeamId})`}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="6 27.33"
            strokeDashoffset="19.66"
            pathLength={100}
            filter={`url(#${glowFilterId})`}
            className="fhl-vent-pulse-b"
          />

          {/* Inner Guard Bezel + Subtle Traveling Circuit */}
          <polygon
            points={hexPoints(42.5)}
            fill="#080B09"
            stroke="#202820"
            strokeWidth="1.8"
          />
          <path
            d={hexPathD(42.5)}
            fill="none"
            stroke="#70E000"
            strokeOpacity="0.65"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeDasharray="15 35"
            pathLength={100}
            className="fhl-beam-cw-slow"
          />
        </svg>
      )}
    />
  )
);
FenzoShieldLoader.displayName = 'FenzoShieldLoader';

/* ==========================================================================
   5. ADVANCED ROTATING HEXAGON (Attachment #5)
   Articulated outer segmented metallic armor brackets rotating subtly around
   a stationary inner metallic hexagon with glowing green directional tips.
   ========================================================================== */
export const FenzoRotatingLoader: React.FC<FenzoHexagonVariantProps> = React.memo(
  (props) => (
    <HexStageShell
      {...props}
      variant="rotating"
      renderSvg={({ metalBezelId, darkCoreId, neonBeamId, glowFilterId, specRimId }) => (
        <svg viewBox="0 0 120 120" className="fenzo-hex-svg" aria-hidden="true">
          <defs>
            <linearGradient id={metalBezelId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#48574A" />
              <stop offset="45%" stopColor="#202820" />
              <stop offset="100%" stopColor="#111713" />
            </linearGradient>
            <radialGradient id={darkCoreId} cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#111713" />
              <stop offset="80%" stopColor="#080B09" />
            </radialGradient>
            <linearGradient id={specRimId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#70E000" stopOpacity="0.48" />
              <stop offset="55%" stopColor="#A0AAA2" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#70E000" stopOpacity="0.48" />
            </linearGradient>
            <linearGradient id={neonBeamId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#4FAD00" />
              <stop offset="50%" stopColor="#A8FF4D" />
              <stop offset="100%" stopColor="#70E000" />
            </linearGradient>
            <filter id={glowFilterId} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer Articulated Armor Brackets — Smooth Controlled Rotation */}
          <g className="fhl-orbit-cw">
            <path
              d={hexPathD(55)}
              fill="none"
              stroke={`url(#${metalBezelId})`}
              strokeWidth="6.2"
              strokeDasharray="19 14.33"
              strokeDashoffset="4"
              pathLength={100}
            />
            <path
              d={hexPathD(55)}
              fill="none"
              stroke={`url(#${specRimId})`}
              strokeWidth="1"
              strokeDasharray="19 14.33"
              strokeDashoffset="4"
              pathLength={100}
            />
            {/* Glowing Green Directional Accent Tips */}
            <path
              d={hexPathD(55.4)}
              fill="none"
              stroke={`url(#${neonBeamId})`}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray="8.5 24.83"
              strokeDashoffset="-1.5"
              pathLength={100}
              filter={`url(#${glowFilterId})`}
            />
          </g>

          {/* Mid Counter-Rotating Fine Metallic Guide */}
          <g className="fhl-orbit-ccw">
            <path
              d={hexPathD(48)}
              fill="none"
              stroke="#70E000"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeDasharray="10 23.33"
              pathLength={100}
            />
          </g>

          {/* Stable Inner Metallic Hexagon Housing Surrounding Stationary FENZO Triangle */}
          <polygon
            points={hexPoints(43.5)}
            fill={`url(#${darkCoreId})`}
            stroke={`url(#${metalBezelId})`}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d={hexPathD(43.5)}
            fill="none"
            stroke="#70E000"
            strokeOpacity="0.72"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeDasharray="14 36"
            pathLength={100}
            filter={`url(#${glowFilterId})`}
            className="fhl-beam-cw"
          />
        </svg>
      )}
    />
  )
);
FenzoRotatingLoader.displayName = 'FenzoRotatingLoader';

/* ==========================================================================
   FULLSCREEN CINEMA STAGE LOADER
   ========================================================================== */
export const FenzoFullScreenLoader: React.FC<FenzoFullScreenLoaderProps> = ({
  visible = true,
  variant = 'rotating',
  size = 'xl',
  progress = null,
  label,
  speed = 'normal',
  language = 'en',
  showPercentage = false,
  showDots = true,
  hasError = false,
  errorMessage,
  onRetry,
  onContinue,
  continueLabel,
  ariaLabel,
  className = '',
}) => {
  if (!visible) return null;

  const fallbackError =
    language === 'fa'
      ? 'بارگذاری بیش از حد معمول طول کشید.'
      : language === 'ar'
      ? 'استغرق التحميل وقتاً أطول من المعتاد.'
      : 'Loading took longer than expected.';

  const retryText =
    language === 'fa' ? 'تلاش مجدد' : language === 'ar' ? 'إعادة المحاولة' : 'Retry';
  const continueText =
    continueLabel ||
    (language === 'fa' ? 'ادامه' : language === 'ar' ? 'متابعة' : 'Continue');

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={ariaLabel || label || 'FENZO Loading'}
      className={`fenzo-hex-fullscreen fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#080B09] px-5 sm:px-8 select-none ${className}`}
    >
      {/* Subtle Ambient Dark-Emerald Cinema Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_52%_42%_at_50%_46%,rgba(112,224,0,0.12)_0%,rgba(17,23,19,0.22)_38%,rgba(8,11,9,0)_74%)]"
      />

      {hasError ? (
        <div className="relative z-10 max-w-sm text-center space-y-4">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#70E000]/30 bg-[#111713] text-[#70E000]">
            <AppIcon name="ui.warning" size="xs" />
          </div>
          <p className="text-sm text-[#A0AAA2] leading-relaxed">
            {errorMessage || fallbackError}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#70E000] px-4 py-2 text-xs font-bold text-[#080B09] hover:brightness-105 transition-all cursor-pointer"
              >
                <AppIcon name="ui.refresh" size="xs" />
                <span>{retryText}</span>
              </button>
            )}
            {onContinue && (
              <button
                type="button"
                onClick={onContinue}
                className="inline-flex items-center rounded-lg border border-white/15 bg-[#111713] px-4 py-2 text-xs font-medium text-[#A0AAA2] hover:border-[#70E000]/60 hover:text-[#F5F7F4] transition-colors cursor-pointer"
              >
                {continueText}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex flex-col items-center">
          <FenzoLoader
            variant={variant}
            size={size}
            progress={progress}
            label={label}
            speed={speed}
            language={language}
            showPercentage={showPercentage}
            showDots={showDots}
            fullscreen={false}
          />

          {onContinue && continueLabel && (
            <button
              type="button"
              onClick={onContinue}
              className="mt-6 text-[11px] font-medium tracking-[0.16em] text-[#A0AAA2] hover:text-[#70E000] transition-colors cursor-pointer"
            >
              {continueText}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

/* ==========================================================================
   UNIFIED FENZO LOADER ENTRY POINT
   ========================================================================== */
export const FenzoLoader: React.FC<FenzoLoaderProps> = ({
  variant = 'hexagon',
  fullscreen = false,
  ...rest
}) => {
  if (fullscreen) {
    return <FenzoFullScreenLoader variant={variant} {...rest} />;
  }

  switch (variant) {
    case 'double':
      return <FenzoDoubleLayerLoader {...rest} />;
    case 'neon':
      return <FenzoNeonLoader {...rest} />;
    case 'shield':
      return <FenzoShieldLoader {...rest} />;
    case 'rotating':
      return <FenzoRotatingLoader {...rest} />;
    case 'hexagon':
    default:
      return <FenzoHexagonLoader {...rest} />;
  }
};
