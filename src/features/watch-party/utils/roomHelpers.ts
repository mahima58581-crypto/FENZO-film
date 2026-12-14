import { Language, MediaItem, tText } from '../../../types/streaming';

export function formatTimecode(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

export function formatRelativeTimestamp(ts: number, lang: Language): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 45) {
    return lang === 'fa' ? 'هم‌اکنون' : lang === 'ar' ? 'الآن' : 'Just now';
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return lang === 'fa'
      ? `${diffMin} دقیقه پیش`
      : lang === 'ar'
      ? `منذ ${diffMin} د`
      : `${diffMin}m ago`;
  }
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) {
    return lang === 'fa'
      ? `${diffHours} ساعت پیش`
      : lang === 'ar'
      ? `منذ ${diffHours} س`
      : `${diffHours}h ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  return lang === 'fa'
    ? `${diffDays} روز پیش`
    : lang === 'ar'
    ? `منذ ${diffDays} ي`
    : `${diffDays}d ago`;
}

export function formatClockTime(ts: number, lang: Language): string {
  try {
    return new Date(ts).toLocaleTimeString(
      lang === 'fa' ? 'fa-IR' : lang === 'ar' ? 'ar-AE' : 'en-US',
      { hour: '2-digit', minute: '2-digit' }
    );
  } catch {
    return '00:00';
  }
}

export function buildWatchPartyInviteLink(code: string, token: string): string {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://fenzo.cinema';
  return `${origin}/watch-party/${encodeURIComponent(code)}?token=${encodeURIComponent(token)}`;
}

export function parseInviteInput(raw: string): { code: string; token?: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Handle full URL or path
  if (trimmed.includes('/watch-party') || trimmed.startsWith('http')) {
    try {
      const normalized = trimmed.startsWith('http')
        ? trimmed
        : `https://fenzo.cinema${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
      const url = new URL(normalized);
      const token = url.searchParams.get('token') || undefined;
      const parts = url.pathname.split('/').filter(Boolean);
      const codeIdx = parts.findIndex((p) => p.toLowerCase() === 'watch-party');
      const rawCode = codeIdx >= 0 ? parts[codeIdx + 1] : parts[parts.length - 1];
      if (rawCode) {
        return { code: rawCode.toUpperCase(), token };
      }
    } catch {
      // Fallback to direct code parsing
    }
  }

  // Handle direct code or code?token=...
  const [left, query] = trimmed.split('?');
  const code = left.trim().toUpperCase();
  if (!/^[A-Z0-9-]{4,16}$/.test(code)) return null;
  let token: string | undefined;
  if (query) {
    const params = new URLSearchParams(query);
    token = params.get('token') || undefined;
  }
  return { code, token };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FZ';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getDefaultRoomName(media: MediaItem, lang: Language): string {
  const title = tText(media.title, lang);
  if (lang === 'fa') return `اکران خصوصی · ${title}`;
  if (lang === 'ar') return `عرض خاص · ${title}`;
  return `${title} Screening`;
}

/**
 * Plays a gentle luxury-cinema chime during the 3-2-1 countdown when audio is explicitly enabled.
 */
export function playCountdownChime(step: number | 'play'): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const freq = step === 'play' ? 880 : 523.25 + (4 - Number(step)) * 55;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (step === 'play' ? 0.36 : 0.18));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (step === 'play' ? 0.38 : 0.2));
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 450);
  } catch {
    // Ignore autoplay-policy audio restriction errors
  }
}
