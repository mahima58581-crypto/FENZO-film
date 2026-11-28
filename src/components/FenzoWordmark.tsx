import React, { useEffect, useState } from 'react';

export const FENZO_LOGO_SRC = '/assets/aistudio/image_31a3ef8f.png';

let cachedCleanLogoUrl: string | null = null;
let pendingLogoPromise: Promise<string> | null = null;

function processLogoTransparency(): Promise<string> {
  if (cachedCleanLogoUrl) return Promise.resolve(cachedCleanLogoUrl);
  if (pendingLogoPromise) return pendingLogoPromise;

  pendingLogoPromise = new Promise<string>((resolve) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve(FENZO_LOGO_SRC);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) {
          resolve(FENZO_LOGO_SRC);
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(FENZO_LOGO_SRC);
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

        // Smooth 1px outer fringe so there is no dark checkerboard halo on navy backgrounds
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
          resolve(FENZO_LOGO_SRC);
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
          resolve(FENZO_LOGO_SRC);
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
        resolve(FENZO_LOGO_SRC);
      }
    };
    img.onerror = () => resolve(FENZO_LOGO_SRC);
    img.src = FENZO_LOGO_SRC;
  });

  return pendingLogoPromise;
}

export function useCleanFenzoLogo(): string {
  const [logoSrc, setLogoSrc] = useState<string>(() => cachedCleanLogoUrl || FENZO_LOGO_SRC);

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
          className="pointer-events-none absolute -inset-x-14 -inset-y-10 rounded-full bg-[#FFD000]/22 blur-3xl"
        />
        <img
          src={logoSrc}
          alt="FENZO Logo"
          className="relative h-24 w-24 sm:h-28 sm:w-28 object-contain contrast-[1.06] saturate-[1.08] drop-shadow-[0_6px_24px_rgba(255,208,0,0.42)] animate-fenzo-reveal"
        />
        <span
          dir="ltr"
          className="relative mt-4 text-3xl sm:text-5xl font-bold tracking-[0.28em] ps-[0.28em] text-[#F8FAFC] animate-fenzo-reveal"
        >
          FEN<span className="text-[#FFD000]">ZO</span>
        </span>
        <span
          aria-hidden="true"
          className="relative mt-4 h-[2px] w-24 rounded-full bg-gradient-to-r from-[#FFD000] to-[#FFEB38] shadow-[0_0_16px_rgba(255,208,0,0.65)] animate-fenzo-line"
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
          className={`${emblemSize} object-contain select-none`}
        />
        <div className={`h-[2px] ${barWidth} overflow-hidden rounded-full bg-[#081A38] ring-1 ring-[#12366A]/80`}>
          <div className="fenzo-splash-loader-beam h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#FFD000] to-[#FFEB38] shadow-[0_0_10px_rgba(255,208,0,0.85)]" />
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
        className={`${iconSize} object-contain shrink-0 select-none contrast-[1.06] saturate-[1.08] drop-shadow-[0_2px_12px_rgba(255,208,0,0.34)] ${className}`}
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
        className={`${iconSize} object-contain shrink-0 contrast-[1.06] saturate-[1.08] drop-shadow-[0_2px_12px_rgba(255,208,0,0.36)]`}
      />
      <span dir="ltr" className={`font-bold text-[#F8FAFC] ${textSize}`}>
        FEN<span className="text-[#FFD000]">ZO</span>
      </span>
    </span>
  );
};
