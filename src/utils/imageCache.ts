export interface ImageFailureContext {
  contentId?: string;
  alt?: string;
}

const loadedImageUrls = new Set<string>();
const failedImageUrls = new Set<string>();
const inFlightPreloads = new Map<string, Promise<void>>();
const loggedFailureKeys = new Set<string>();

function normalizeUrl(src?: string | null): string {
  return typeof src === 'string' ? src.trim() : '';
}

export function isImageCached(src?: string | null): boolean {
  const clean = normalizeUrl(src);
  return clean.length > 0 && loadedImageUrls.has(clean);
}

export function hasImageFailed(src?: string | null): boolean {
  const clean = normalizeUrl(src);
  return clean.length > 0 && failedImageUrls.has(clean);
}

export function markImageLoaded(src?: string | null): void {
  const clean = normalizeUrl(src);
  if (!clean) return;
  failedImageUrls.delete(clean);
  loadedImageUrls.add(clean);
}

export function markImageFailed(
  src?: string | null,
  context?: ImageFailureContext
): void {
  const clean = normalizeUrl(src);
  if (!clean) return;
  loadedImageUrls.delete(clean);
  failedImageUrls.add(clean);

  const logKey = `${context?.contentId ?? ''}::${clean}`;
  if (!loggedFailureKeys.has(logKey)) {
    loggedFailureKeys.add(logKey);
    console.warn('[FENZO Image] Failed to load artwork', {
      contentId: context?.contentId ?? 'unknown',
      src: clean,
      alt: context?.alt ?? '',
    });
  }
}

export function preloadImage(
  src?: string | null,
  options?: { fetchPriority?: 'high' | 'low' | 'auto' }
): Promise<void> {
  const clean = normalizeUrl(src);
  if (!clean || typeof window === 'undefined') {
    return Promise.resolve();
  }

  if (loadedImageUrls.has(clean) || failedImageUrls.has(clean)) {
    return Promise.resolve();
  }

  const existing = inFlightPreloads.get(clean);
  if (existing) {
    return existing;
  }

  const promise = new Promise<void>((resolve) => {
    const img = new window.Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    if (options?.fetchPriority) {
      try {
        (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority =
          options.fetchPriority;
      } catch {
        // Ignore unsupported browser property assignment
      }
    }

    const cleanup = () => {
      img.onload = null;
      img.onerror = null;
      inFlightPreloads.delete(clean);
    };

    img.onload = () => {
      markImageLoaded(clean);
      cleanup();
      resolve();
    };

    img.onerror = () => {
      // Do not mark permanent failure on speculative preload; let rendered element report if needed
      cleanup();
      resolve();
    };

    img.src = clean;

    if (img.complete && img.naturalWidth > 0) {
      markImageLoaded(clean);
      cleanup();
      resolve();
    }
  });

  inFlightPreloads.set(clean, promise);
  return promise;
}

export function preloadAdjacentImages(
  urls: Array<string | null | undefined>,
  activeIndex: number,
  visibleCount: number,
  lookahead = 2
): void {
  if (urls.length === 0) return;

  const start = Math.max(0, activeIndex - 1);
  const end = Math.min(
    urls.length - 1,
    activeIndex + Math.max(1, Math.floor(visibleCount)) + lookahead
  );

  for (let i = start; i <= end; i++) {
    const candidate = urls[i];
    if (candidate) {
      void preloadImage(candidate, { fetchPriority: 'low' });
    }
  }
}
