import { ScreenView } from '../../types/streaming';

/**
 * FENZO — Cinematic Page Transition Tokens
 * Durations sit cleanly inside the 350–500ms page window and 200–300ms content window.
 */
export const FENZO_TRANSITION_TOKENS = {
  /** Primary decelerating cinematic easing */
  easeCinema: [0.22, 1, 0.36, 1] as const,
  /** Fast, controlled exit easing */
  easeExit: [0.4, 0, 0.2, 1] as const,
  /** Standard page enter duration (seconds) */
  pageEnterDuration: 0.42,
  /** Snappy page exit duration (seconds) so interactions stay responsive */
  pageExitDuration: 0.18,
  /** Small in-page content transition duration (seconds) */
  contentDuration: 0.24,
  /** Subtle directional shift in pixels */
  directionalOffsetPx: 16,
  /** Subtle upward reveal shift in pixels */
  revealOffsetPx: 10,
} as const;

export type NavigationDirection = 'forward' | 'back';

export type TransitionStyle = 'reveal' | 'directional' | 'fade';

export interface RouteTransitionProfile {
  style: TransitionStyle;
  /** Subtle horizontal movement offset (px), 0 if pure vertical/fade */
  xOffset: number;
  /** Subtle vertical upward reveal offset (px) */
  yOffset: number;
  /** Subtle blur strength on transition (px) */
  blurPx: number;
  /** Selective neon-green cinema light sweep (used sparingly) */
  showLightSweep: boolean;
  /** Enter animation duration (seconds) */
  enterDuration: number;
  /** Exit animation duration (seconds) */
  exitDuration: number;
}

const DIRECTIONAL_SCREENS = new Set<ScreenView>([
  'search',
  'categories',
  'movies',
  'series',
  'watchlist',
  'history',
  'profile',
  'settings',
  'downloads',
  'cast-explorer',
]);

const SWEEP_ELIGIBLE_SCREENS = new Set<ScreenView>([
  'details',
  'cast-profile',
  'subscription',
  'membership',
  'soundtrack-detail',
]);

const CINEMA_REVEAL_SCREENS = new Set<ScreenView>([
  'home',
  'details',
  'cast-profile',
  'subscription',
  'membership',
  'soundtrack-detail',
  'discovery',
  'release-calendar',
  'soundtracks',
  'watch-party',
  'academy',
  'fenzo-ai',
]);

/**
 * Selects a refined, restrained transition profile for each route change.
 * Keeps motion cohesive, prevents jarring slides, and uses the subtle green
 * light sweep selectively on hero/detail/membership transitions only.
 */
export function getRouteTransitionProfile(
  fromScreen: ScreenView,
  toScreen: ScreenView,
  direction: NavigationDirection,
  isRtl: boolean
): RouteTransitionProfile {
  const dirSign = (direction === 'back' ? -1 : 1) * (isRtl ? -1 : 1);

  if (SWEEP_ELIGIBLE_SCREENS.has(toScreen)) {
    return {
      style: 'reveal',
      xOffset: direction === 'back' ? -10 * (isRtl ? -1 : 1) : 0,
      yOffset: FENZO_TRANSITION_TOKENS.revealOffsetPx,
      blurPx: 4,
      showLightSweep: fromScreen !== toScreen,
      enterDuration: 0.46,
      exitDuration: FENZO_TRANSITION_TOKENS.pageExitDuration,
    };
  }

  if (DIRECTIONAL_SCREENS.has(toScreen)) {
    return {
      style: 'directional',
      xOffset: FENZO_TRANSITION_TOKENS.directionalOffsetPx * dirSign,
      yOffset: 4,
      blurPx: 2.5,
      showLightSweep: false,
      enterDuration: FENZO_TRANSITION_TOKENS.pageEnterDuration,
      exitDuration: FENZO_TRANSITION_TOKENS.pageExitDuration,
    };
  }

  if (CINEMA_REVEAL_SCREENS.has(toScreen)) {
    return {
      style: 'reveal',
      xOffset: 0,
      yOffset: 8,
      blurPx: 3,
      showLightSweep: false,
      enterDuration: FENZO_TRANSITION_TOKENS.pageEnterDuration,
      exitDuration: FENZO_TRANSITION_TOKENS.pageExitDuration,
    };
  }

  return {
    style: 'fade',
    xOffset: 0,
    yOffset: 4,
    blurPx: 2,
    showLightSweep: false,
    enterDuration: 0.36,
    exitDuration: 0.16,
  };
}
