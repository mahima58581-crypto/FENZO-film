import React, { useEffect, useState } from 'react';

export const FENZO_LOGO_SRC = '/assets/aistudio/image_31a3ef8f.png';

const GRAPHITE_NOIR_FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none">
      <defs>
        <linearGradient id="fgrad" x1="16" y1="12" x2="112" y2="116" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F5F5F7"/>
          <stop offset="52%" stop-color="#9D9FA8"/>
          <stop offset="100%" stop-color="#191A1F"/>
        </linearGradient>
      </defs>
      <rect x="10" y="10" width="108" height="108" rx="28" fill="#101114" stroke="#9D9FA8" stroke-opacity="0.55" stroke-width="3"/>
      <path d="M40 32h50l-6 15H56v14h24l-5 14H56v23H40V32z" fill="url(#fgrad)"/>
      <path d="M40 32h50l-6 15H56" stroke="#70E000" stroke-opacity="0.92" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`
  );

let cachedCleanLogoUrl: string | null = null;
let pendingLogoPromise: Promise<string> | null = null;

function lerpChannel(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * Math.max(0, Math.min(1, t)));
}

function mixRgb(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): [number, number, number] {
  return [
    lerpChannel(c1[0], c2[0], t),
    lerpChannel(c1[1], c2[1], t),
    lerpChannel(c1[2], c2[2], t),
  ];
}

function processLogoTransparency(): Promise<string> {
  if (cachedCleanLogoUrl) return Promise.resolve(cachedCleanLogoUrl);
  if (pendingLogoPromise) return pendingLogoPromise;

  pendingLogoPromise = new Promise<string>((resolve) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve(GRAPHITE_NOIR_FALLBACK_SVG);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) {
          resolve(GRAPHITE_NOIR_FALLBACK_SVG);
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(GRAPHITE_NOIR_FALLBACK_SVG);
          return;
        }

        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        const isBgPixel = (pixelIdx: number) => {
          const i = pixelIdx * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 20) return true;
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          return max <= 26 && max - min <= 10;
        };

        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const enqueue = (x: number, y: number) => {
          const idx = y * w + x;
          if (!visited[idx] && isBgPixel(idx)) {
            visited[idx] = 1;
            queue[tail++] = idx;
          }
        };

        for (let x = 0; x < w; x++) {
          enqueue(x, 0);
          enqueue(x, h - 1);
        }
        for (let y = 1; y < h - 1; y++) {
          enqueue(0, y);
          enqueue(w - 1, y);
        }

        while (head < tail) {
          const curr = queue[head++];
          const cx = curr % w;
          const cy = (curr - cx) / w;
          if (cx + 1 < w) enqueue(cx + 1, cy);
          if (cx - 1 >= 0) enqueue(cx - 1, cy);
          if (cy + 1 < h) enqueue(cx, cy + 1);
          if (cy - 1 >= 0) enqueue(cx, cy - 1);
        }

        for (let idx = 0; idx < w * h; idx++) {
          if (visited[idx]) {
            data[idx * 4 + 3] = 0;
          }
        }

        // Smooth 1px outer fringe for clean blending on both light cream and dark ocean surfaces
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            if (visited[idx]) continue;
            const touchesBg =
              visited[idx - 1] ||
              visited[idx + 1] ||
              visited[idx - w] ||
              visited[idx + w];
            if (!touchesBg) continue;
            const i = idx * 4;
            const lum = Math.max(data[i], data[i + 1], data[i + 2]);
            if (lum < 44) {
              const factor = Math.max(0, Math.min(1, (lum - 14) / 30));
              data[i + 3] = Math.round(data[i + 3] * factor);
            }
          }
        }

        // Remap logo pixels cleanly into FENZO Graphite & Titanium Carbon palette
        const CARBON_BLACK: [number, number, number] = [16, 17, 20]; // #101114
        const GRAPHITE_GRAY: [number, number, number] = [25, 26, 31]; // #191A1F
        const TITANIUM_STEEL: [number, number, number] = [92, 96, 108]; // #5C606C
        const NEON_LIME: [number, number, number] = [112, 224, 0]; // #70E000
        const ASH_SILVER: [number, number, number] = [157, 159, 168]; // #9D9FA8
        const STUDIO_WHITE: [number, number, number] = [245, 245, 247]; // #F5F5F7

        for (let idx = 0; idx < w * h; idx++) {
          const i = idx * 4;
          if (data[i + 3] <= 8) continue;

          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

          let mapped: [number, number, number];
          if (max - min < 22 && lum > 0.84) {
            mapped = STUDIO_WHITE;
          } else if (r > b + 16) {
            // Warm metallic bevels -> Titanium Steel -> Neon Lime -> Studio White highlights
            if (lum < 0.45) {
              mapped = mixRgb(GRAPHITE_GRAY, TITANIUM_STEEL, lum / 0.45);
            } else if (lum < 0.78) {
              mapped = mixRgb(TITANIUM_STEEL, NEON_LIME, (lum - 0.45) / 0.33);
            } else {
              mapped = mixRgb(NEON_LIME, STUDIO_WHITE, (lum - 0.78) / 0.22);
            }
          } else {
            // Cool metallic body -> Carbon Black -> Graphite Gray -> Ash Silver -> Studio White
            if (lum < 0.25) {
              mapped = mixRgb(CARBON_BLACK, GRAPHITE_GRAY, lum / 0.25);
            } else if (lum < 0.65) {
              mapped = mixRgb(GRAPHITE_GRAY, ASH_SILVER, (lum - 0.25) / 0.40);
            } else {
              mapped = mixRgb(ASH_SILVER, STUDIO_WHITE, (lum - 0.65) / 0.35);
            }
          }

          data[i] = mapped[0];
          data[i + 1] = mapped[1];
          data[i + 2] = mapped[2];
        }

        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const alpha = data[(y * w + x) * 4 + 3];
            if (alpha > 12) {
              if (x < minX) minX = x;
              if (y < minY) minY = y;
              if (x > maxX) maxX = x;
              if (y > maxY) maxY = y;
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);

        if (maxX <= minX || maxY <= minY) {
          resolve(GRAPHITE_NOIR_FALLBACK_SVG);
          return;
        }

        const pad = 4;
        const sx = Math.max(0, minX - pad);
        const sy = Math.max(0, minY - pad);
        const sw = Math.min(w - sx, maxX - minX + 1 + pad * 2);
        const sh = Math.min(h - sy, maxY - minY + 1 + pad * 2);

        const cropped = document.createElement('canvas');
        cropped.width = sw;
        cropped.height = sh;
        const cctx = cropped.getContext('2d');
        if (!cctx) {
          resolve(GRAPHITE_NOIR_FALLBACK_SVG);
          return;
        }
        cctx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);

        const cleanUrl = cropped.toDataURL('image/png');
        cachedCleanLogoUrl = cleanUrl;

        const iconLink = document.querySelector("link[rel='icon']");
        if (iconLink) {
          iconLink.setAttribute('href', cleanUrl);
        }

        resolve(cleanUrl);
      } catch {
        resolve(GRAPHITE_NOIR_FALLBACK_SVG);
      }
    };
    img.onerror = () => resolve(GRAPHITE_NOIR_FALLBACK_SVG);
    img.src = FENZO_LOGO_SRC;
  });

  return pendingLogoPromise;
}

export function useCleanFenzoLogo(): string {
  const [logoSrc, setLogoSrc] = useState<string>(
    () => cachedCleanLogoUrl || GRAPHITE_NOIR_FALLBACK_SVG
  );

  useEffect(() => {
    let active = true;
    processLogoTransparency().then((url) => {
      if (active && url !== logoSrc) {
        setLogoSrc(url);
      }
    });
    return () => {
      active = false;
    };
  }, [logoSrc]);

  return logoSrc;
}

interface FenzoWordmarkProps {
  variant?: 'mark' | 'icon' | 'animated' | 'spinner';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const FenzoWordmark: React.FC<FenzoWordmarkProps> = ({
  variant = 'mark',
  size = 'md',
  className = '',
}) => {
  const logoSrc = useCleanFenzoLogo();

  if (variant === 'animated') {
    return (
      <div className={`relative inline-flex flex-col items-center justify-center select-none ${className}`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-14 -inset-y-10 rounded-full bg-[#9D9FA8]/16 blur-3xl"
        />
        <img
          src={logoSrc}
          alt="FENZO Logo"
          className="relative h-24 w-24 sm:h-28 sm:w-28 object-contain contrast-[1.08] drop-shadow-[0_6px_26px_rgba(16,17,20,0.68)] animate-fenzo-reveal"
        />
        <span
          dir="ltr"
          className="relative mt-4 text-3xl sm:text-5xl font-bold tracking-[0.28em] ps-[0.28em] text-[#F5F5F7] animate-fenzo-reveal"
        >
          FEN<span className="text-[#70E000]">ZO</span>
        </span>
        <span
          aria-hidden="true"
          className="relative mt-4 h-[2px] w-24 rounded-full bg-gradient-to-r from-[#9D9FA8] via-[#F5F5F7] to-[#70E000] shadow-[0_0_16px_rgba(112,224,0,0.42)] animate-fenzo-line"
        />
      </div>
    );
  }

  if (variant === 'spinner') {
    const emblemSize = {
      sm: 'h-7 w-7',
      md: 'h-10 w-10',
      lg: 'h-14 w-14',
      xl: 'h-20 w-20',
    }[size];
    const barWidth = {
      sm: 'w-10',
      md: 'w-14',
      lg: 'w-20',
      xl: 'w-28',
    }[size];

    return (
      <div className={`inline-flex flex-col items-center justify-center gap-2 ${className}`}>
        <img
          src={logoSrc}
          alt="FENZO"
          className={`${emblemSize} object-contain select-none drop-shadow-[0_4px_14px_rgba(16,17,20,0.56)]`}
        />
        <div className={`h-[2.5px] ${barWidth} overflow-hidden rounded-full bg-[#191A1F] ring-1 ring-[#9D9FA8]/30`}>
          <div className="fenzo-splash-loader-beam h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#C4C8D0] to-[#70E000] shadow-[0_0_12px_rgba(112,224,0,0.5)]" />
        </div>
      </div>
    );
  }

  const iconSize = {
    sm: 'h-7 w-7',
    md: 'h-9 w-9 sm:h-10 sm:w-10',
    lg: 'h-11 w-11 sm:h-12 sm:w-12',
    xl: 'h-14 w-14 sm:h-16 sm:w-16',
  }[size];

  if (variant === 'icon') {
    return (
      <img
        src={logoSrc}
        alt="FENZO"
        className={`${iconSize} object-contain shrink-0 select-none contrast-[1.06] drop-shadow-[0_2px_14px_rgba(16,17,20,0.52)] ${className}`}
      />
    );
  }

  const textSize = {
    sm: 'text-base tracking-[0.20em]',
    md: 'text-lg sm:text-xl tracking-[0.22em]',
    lg: 'text-2xl tracking-[0.24em]',
    xl: 'text-3xl tracking-[0.26em]',
  }[size];

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}>
      <img
        src={logoSrc}
        alt="FENZO Logo"
        className={`${iconSize} object-contain shrink-0 contrast-[1.06] drop-shadow-[0_2px_14px_rgba(16,17,20,0.48)]`}
      />
      <span dir="ltr" className={`font-bold text-[#101114] dark:text-[#F5F5F7] ${textSize}`}>
        FEN<span className="text-[#4B4F58] dark:text-[#70E000]">ZO</span>
      </span>
    </span>
  );
};
