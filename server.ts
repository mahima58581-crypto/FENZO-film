import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import { CATALOG } from './src/data/catalog';
import {
  filterCatalogForViewer,
  isMediaRestrictedForMinor,
} from './src/features/auth/utils/ageRestriction';
import { validateDateOfBirth } from './src/features/auth/utils/dateValidation';
import {
  maskPhoneNumber,
  normalizePhoneNumber,
  validateFullName,
} from './src/features/auth/utils/phoneValidation';

dotenv.config();

const PORT = Number.parseInt(process.env.PORT || '3000', 10);
const isProd = process.env.NODE_ENV === 'production';

// ---------------------------------------------------------------------------
// Security & Encryption Primitives (Server-Side Only)
// ---------------------------------------------------------------------------
const DATA_KEY = crypto
  .createHash('sha256')
  .update(process.env.FENZO_DATA_KEY || crypto.randomBytes(32))
  .digest();

const HMAC_SECRET = process.env.FENZO_SESSION_SECRET
  ? Buffer.from(process.env.FENZO_SESSION_SECRET, 'utf8')
  : crypto.randomBytes(32);

function encryptSensitive(plaintext: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', DATA_KEY, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('base64url')}.${authTag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

function hashIdentifier(value: string): string {
  return crypto.createHmac('sha256', HMAC_SECRET).update(value).digest('hex');
}

function getSmsConfig() {
  const accountSid = (process.env.TWILIO_ACCOUNT_SID || '').trim();
  const authToken = (process.env.TWILIO_AUTH_TOKEN || '').trim();
  const verifyServiceSid = (process.env.TWILIO_VERIFY_SERVICE_SID || '').trim();
  const smsConfigured = Boolean(accountSid && authToken && verifyServiceSid);
  return { accountSid, authToken, verifyServiceSid, smsConfigured };
}

// ---------------------------------------------------------------------------
// In-Memory Stores (No Sensitive Data Ever Stored in Client localStorage)
// ---------------------------------------------------------------------------
interface StoredUser {
  id: string;
  phoneHash: string;
  encryptedPhone: string;
  maskedPhone: string;
  name: string;
  isPhoneVerified: boolean;
  ageVerified: boolean;
  isAdult: boolean;
  encryptedDob: string | null;
  onboardingCompleted: boolean;
  termsAcceptedAt: string | null;
  privacyAcceptedAt: string | null;
  planId: 'standard' | 'cinema' | 'signature';
  createdAt: string;
  updatedAt: string;
}

interface OtpChallenge {
  id: string;
  phoneHash: string;
  e164: string;
  maskedPhone: string;
  mode: 'register' | 'login' | 'change-phone';
  fullName?: string;
  targetUserId?: string;
  termsAccepted?: boolean;
  privacyAccepted?: boolean;
  attempts: number;
  createdAt: number;
  expiresAt: number;
}

interface ServerSession {
  tokenHash: string;
  userId: string;
  createdAt: number;
  expiresAt: number;
}

const usersById = new Map<string, StoredUser>();
const userIdByPhoneHash = new Map<string, string>();
const challengesById = new Map<string, OtpChallenge>();
const sessionsByTokenHash = new Map<string, ServerSession>();

// Rate limit buckets (per phoneHash & per IP)
const phoneOtpTimestamps = new Map<string, number[]>();
const ipOtpTimestamps = new Map<string, number[]>();

const OTP_TTL_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_OTP_PER_PHONE_WINDOW = 5;
const MAX_OTP_PER_IP_WINDOW = 15;
const MAX_VERIFY_ATTEMPTS = 5;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function pruneRateBucket(map: Map<string, number[]>, key: string, now: number): number[] {
  const existing = (map.get(key) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  map.set(key, existing);
  return existing;
}

function serializeUser(user: StoredUser) {
  return {
    id: user.id,
    name: user.name,
    maskedPhone: user.maskedPhone,
    isPhoneVerified: user.isPhoneVerified,
    ageVerified: user.ageVerified,
    isAdult: user.isAdult,
    contentPolicy: user.isAdult ? ('adult-allowed' as const) : ('teen-restricted' as const),
    onboardingCompleted: user.onboardingCompleted,
    termsAcceptedAt: user.termsAcceptedAt,
    privacyAcceptedAt: user.privacyAcceptedAt,
    planId: user.planId,
    createdAt: user.createdAt,
  };
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length >= 24 ? token : null;
}

function getAuthenticatedUser(req: Request): StoredUser | null {
  const token = extractBearerToken(req);
  if (!token) return null;
  const tokenHash = hashIdentifier(token);
  const session = sessionsByTokenHash.get(tokenHash);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    sessionsByTokenHash.delete(tokenHash);
    return null;
  }
  return usersById.get(session.userId) ?? null;
}

function createSession(userId: string): string {
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashIdentifier(rawToken);
  const now = Date.now();
  sessionsByTokenHash.set(tokenHash, {
    tokenHash,
    userId,
    createdAt: now,
    expiresAt: now + SESSION_TTL_MS,
  });
  return rawToken;
}

// ---------------------------------------------------------------------------
// Real SMS Verification Provider (Twilio Verify API)
// ---------------------------------------------------------------------------
async function sendRealSmsOtp(e164: string): Promise<{ ok: boolean; status?: string; error?: string }> {
  const { accountSid, authToken, verifyServiceSid, smsConfigured } = getSmsConfig();
  if (!smsConfigured) {
    return { ok: false, error: 'SMS_PROVIDER_NOT_CONFIGURED' };
  }

  const endpoint = `https://verify.twilio.com/v2/Services/${encodeURIComponent(verifyServiceSid)}/Verifications`;
  const basicAuth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
  const body = new URLSearchParams({ To: e164, Channel: 'sms' });

  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });

  if (!resp.ok) {
    return { ok: false, error: `SMS_DISPATCH_FAILED_${resp.status}` };
  }
  const data = (await resp.json()) as { status?: string };
  return { ok: true, status: data.status };
}

async function checkRealSmsOtp(e164: string, code: string): Promise<{ approved: boolean; error?: string }> {
  const { accountSid, authToken, verifyServiceSid, smsConfigured } = getSmsConfig();
  if (!smsConfigured) {
    return { approved: false, error: 'SMS_PROVIDER_NOT_CONFIGURED' };
  }

  const endpoint = `https://verify.twilio.com/v2/Services/${encodeURIComponent(verifyServiceSid)}/VerificationCheck`;
  const basicAuth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
  const body = new URLSearchParams({ To: e164, Code: code });

  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });

  if (!resp.ok) {
    return { approved: false, error: `SMS_CHECK_FAILED_${resp.status}` };
  }
  const data = (await resp.json()) as { status?: string };
  return { approved: data.status === 'approved' };
}

// ---------------------------------------------------------------------------
// Express App Setup
// ---------------------------------------------------------------------------
async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Hardened response headers for API responses
  app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });

  // 0. Connectivity Health Check (non-cached ping for genuine online verification)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({ ok: true, service: 'fenzo' });
  });
  app.head('/api/health', (_req: Request, res: Response) => {
    res.status(200).end();
  });

  // 1. SMS Provider Status (never exposes secrets)
  app.get('/api/auth/provider-status', (_req: Request, res: Response) => {
    const { smsConfigured } = getSmsConfig();
    res.json({
      smsConfigured,
      providerName: smsConfigured ? 'Twilio Verify' : null,
      requiresBackendSmsSetup: !smsConfigured,
    });
  });

  // 2. Current Session
  app.get('/api/auth/session', (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    const { smsConfigured } = getSmsConfig();
    if (!user) {
      res.json({ authenticated: false, account: null, smsConfigured });
      return;
    }
    res.json({
      authenticated: true,
      account: serializeUser(user),
      smsConfigured,
    });
  });

  // 3. Request Real OTP (rate-limited by phone & IP)
  app.post('/api/auth/request-otp', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const mode = body.mode === 'login' ? 'login' : body.mode === 'change-phone' ? 'change-phone' : 'register';
    const dialCode = typeof body.dialCode === 'string' ? body.dialCode : '+964';
    const phoneInput = typeof body.phone === 'string' ? body.phone : '';
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim().replace(/\s+/g, ' ') : '';
    const termsAccepted = body.termsAccepted === true;
    const privacyAccepted = body.privacyAccepted === true;

    const normalized = normalizePhoneNumber(dialCode, phoneInput);
    if (!normalized.valid) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_PHONE',
        message: 'Please enter a valid mobile number with country code.',
      });
      return;
    }

    if (mode === 'register') {
      if (!validateFullName(fullName)) {
        res.status(400).json({
          ok: false,
          code: 'INVALID_NAME',
          message: 'Please enter a valid full name (at least 2 characters).',
        });
        return;
      }
      if (!termsAccepted || !privacyAccepted) {
        res.status(400).json({
          ok: false,
          code: 'CONSENT_REQUIRED',
          message: 'Explicit agreement to the Terms of Use and Privacy Policy is required.',
        });
        return;
      }
    }

    let currentUser: StoredUser | null = null;
    if (mode === 'change-phone') {
      currentUser = getAuthenticatedUser(req);
      if (!currentUser) {
        res.status(401).json({
          ok: false,
          code: 'UNAUTHORIZED',
          message: 'Please sign in before changing your phone number.',
        });
        return;
      }
    }

    const phoneHash = hashIdentifier(normalized.e164);
    const clientIp = req.ip || 'unknown';
    const now = Date.now();

    // Per-phone resend cooldown & window rate limit
    const phoneHistory = pruneRateBucket(phoneOtpTimestamps, phoneHash, now);
    const lastSent = phoneHistory[phoneHistory.length - 1];
    if (lastSent && now - lastSent < RESEND_COOLDOWN_MS) {
      const retryAfterSeconds = Math.ceil((RESEND_COOLDOWN_MS - (now - lastSent)) / 1000);
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        message: `Please wait ${retryAfterSeconds}s before requesting another code.`,
        retryAfterSeconds,
      });
      return;
    }
    if (phoneHistory.length >= MAX_OTP_PER_PHONE_WINDOW) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        message: 'Too many verification attempts. Please try again later.',
        retryAfterSeconds: Math.ceil(RATE_WINDOW_MS / 1000),
      });
      return;
    }

    // Per-IP rate limit
    const ipHistory = pruneRateBucket(ipOtpTimestamps, clientIp, now);
    if (ipHistory.length >= MAX_OTP_PER_IP_WINDOW) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        message: 'Too many requests from this network. Please try again later.',
        retryAfterSeconds: Math.ceil(RATE_WINDOW_MS / 1000),
      });
      return;
    }

    // Account existence checks (only after SMS provider verification so we don't leak accounts unnecessarily)
    const { smsConfigured } = getSmsConfig();
    if (!smsConfigured) {
      res.status(503).json({
        ok: false,
        code: 'SMS_PROVIDER_NOT_CONFIGURED',
        message:
          'Real SMS OTP verification is not configured on this server yet. Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_VERIFY_SERVICE_SID in server environment secrets to enable live SMS codes.',
      });
      return;
    }

    if (mode === 'login' && !userIdByPhoneHash.has(phoneHash)) {
      res.status(404).json({
        ok: false,
        code: 'ACCOUNT_NOT_FOUND',
        message: 'No registered account was found for this phone number.',
      });
      return;
    }

    if (mode === 'register' && userIdByPhoneHash.has(phoneHash)) {
      res.status(409).json({
        ok: false,
        code: 'ACCOUNT_EXISTS',
        message: 'This phone number is already registered. Please sign in instead.',
      });
      return;
    }

    const smsResult = await sendRealSmsOtp(normalized.e164);
    if (!smsResult.ok) {
      res.status(502).json({
        ok: false,
        code: 'SERVER_ERROR',
        message: 'Unable to send the SMS verification code right now. Please try again.',
      });
      return;
    }

    phoneHistory.push(now);
    ipHistory.push(now);
    phoneOtpTimestamps.set(phoneHash, phoneHistory);
    ipOtpTimestamps.set(clientIp, ipHistory);

    const challengeId = crypto.randomBytes(18).toString('base64url');
    const maskedPhone = maskPhoneNumber(normalized.e164);
    challengesById.set(challengeId, {
      id: challengeId,
      phoneHash,
      e164: normalized.e164,
      maskedPhone,
      mode,
      fullName: mode === 'register' ? fullName : undefined,
      targetUserId: currentUser?.id,
      termsAccepted,
      privacyAccepted,
      attempts: 0,
      createdAt: now,
      expiresAt: now + OTP_TTL_MS,
    });

    res.json({
      ok: true,
      challengeId,
      maskedPhone,
      expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
      resendCooldownSeconds: Math.floor(RESEND_COOLDOWN_MS / 1000),
      mode,
    });
  });

  // 4. Verify Real OTP
  app.post('/api/auth/verify-otp', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const challengeId = typeof body.challengeId === 'string' ? body.challengeId.trim() : '';
    const code = typeof body.code === 'string' ? body.code.replace(/\D/g, '') : '';

    const { smsConfigured } = getSmsConfig();
    if (!smsConfigured) {
      res.status(503).json({
        ok: false,
        code: 'SMS_PROVIDER_NOT_CONFIGURED',
        message:
          'Real SMS OTP verification is not configured on this server yet. No simulated OTP fallback is enabled.',
      });
      return;
    }

    if (!challengeId || code.length < 4 || code.length > 8) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_OTP',
        message: 'Please enter the verification code sent to your phone.',
      });
      return;
    }

    const challenge = challengesById.get(challengeId);
    if (!challenge) {
      res.status(400).json({
        ok: false,
        code: 'OTP_EXPIRED',
        message: 'Verification session expired. Please request a new code.',
      });
      return;
    }

    if (Date.now() > challenge.expiresAt) {
      challengesById.delete(challengeId);
      res.status(400).json({
        ok: false,
        code: 'OTP_EXPIRED',
        message: 'This verification code has expired. Please request a new one.',
      });
      return;
    }

    if (challenge.attempts >= MAX_VERIFY_ATTEMPTS) {
      challengesById.delete(challengeId);
      res.status(429).json({
        ok: false,
        code: 'MAX_ATTEMPTS',
        message: 'Too many invalid attempts. Please request a new verification code.',
      });
      return;
    }

    challenge.attempts += 1;
    const verification = await checkRealSmsOtp(challenge.e164, code);
    if (!verification.approved) {
      res.status(400).json({
        ok: false,
        code: 'INVALID_OTP',
        message: 'Incorrect verification code. Please check the SMS and try again.',
      });
      return;
    }

    challengesById.delete(challengeId);
    const nowIso = new Date().toISOString();

    let user: StoredUser | undefined;
    let isNewAccount = false;

    if (challenge.mode === 'change-phone' && challenge.targetUserId) {
      user = usersById.get(challenge.targetUserId);
      if (!user) {
        res.status(401).json({ ok: false, code: 'UNAUTHORIZED', message: 'Account session invalid.' });
        return;
      }
      userIdByPhoneHash.delete(user.phoneHash);
      user.phoneHash = challenge.phoneHash;
      user.encryptedPhone = encryptSensitive(challenge.e164);
      user.maskedPhone = challenge.maskedPhone;
      user.isPhoneVerified = true;
      user.updatedAt = nowIso;
      userIdByPhoneHash.set(user.phoneHash, user.id);
    } else if (challenge.mode === 'login') {
      const existingId = userIdByPhoneHash.get(challenge.phoneHash);
      user = existingId ? usersById.get(existingId) : undefined;
      if (!user) {
        res.status(404).json({ ok: false, code: 'ACCOUNT_NOT_FOUND', message: 'Account not found.' });
        return;
      }
    } else {
      isNewAccount = true;
      const newId = `fz_${crypto.randomBytes(12).toString('hex')}`;
      user = {
        id: newId,
        phoneHash: challenge.phoneHash,
        encryptedPhone: encryptSensitive(challenge.e164),
        maskedPhone: challenge.maskedPhone,
        name: challenge.fullName || 'FENZO Member',
        isPhoneVerified: true,
        ageVerified: false,
        isAdult: false,
        encryptedDob: null,
        onboardingCompleted: false,
        termsAcceptedAt: challenge.termsAccepted ? nowIso : null,
        privacyAcceptedAt: challenge.privacyAccepted ? nowIso : null,
        planId: 'cinema',
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      usersById.set(newId, user);
      userIdByPhoneHash.set(user.phoneHash, newId);
    }

    const sessionToken = createSession(user.id);
    res.json({
      ok: true,
      sessionToken,
      account: serializeUser(user),
      isNewAccount,
    });
  });

  // 5. Complete Onboarding (Date of Birth + Server-Side Age Verification)
  app.post('/api/auth/complete-onboarding', (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({
        ok: false,
        code: 'UNAUTHORIZED',
        message: 'A verified phone session is required to complete onboarding.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const dobResult = validateDateOfBirth(
      body.day as string | number,
      body.month as string | number,
      body.year as string | number
    );

    if (!dobResult.valid || !dobResult.isoDate || typeof dobResult.isAdult !== 'boolean') {
      res.status(400).json({
        ok: false,
        code: 'INVALID_DOB',
        message: 'Please enter a valid date of birth.',
      });
      return;
    }

    // Store encrypted DOB only on server; never send raw DOB back to client
    user.encryptedDob = encryptSensitive(dobResult.isoDate);
    user.ageVerified = true;
    user.isAdult = dobResult.isAdult;
    user.onboardingCompleted = true;
    if (body.termsAccepted === true && !user.termsAcceptedAt) {
      user.termsAcceptedAt = new Date().toISOString();
    }
    if (body.privacyAccepted === true && !user.privacyAcceptedAt) {
      user.privacyAcceptedAt = new Date().toISOString();
    }
    user.updatedAt = new Date().toISOString();

    res.json({
      ok: true,
      account: serializeUser(user),
    });
  });

  // 6. Logout
  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      sessionsByTokenHash.delete(hashIdentifier(token));
    }
    res.json({ ok: true });
  });

  // 7. Age-Enforced Catalog API (Server-Side Protection Against Bypass)
  app.get('/api/catalog', (req: Request, res: Response) => {
    const user = getAuthenticatedUser(req);
    const isRestrictedMinor = Boolean(user && user.ageVerified && !user.isAdult);
    const query = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const genre = typeof req.query.genre === 'string' ? req.query.genre.trim().toLowerCase() : '';

    let items = filterCatalogForViewer(CATALOG, isRestrictedMinor);
    if (genre) {
      items = items.filter((item) => item.genres.includes(genre as typeof item.genres[number]));
    }
    if (query) {
      items = items.filter(
        (item) =>
          item.originalTitle.toLowerCase().includes(query) ||
          item.title.en.toLowerCase().includes(query) ||
          item.title.ar.toLowerCase().includes(query) ||
          (item.title.fa || '').toLowerCase().includes(query)
      );
    }

    res.json({
      items,
      total: items.length,
      contentPolicy: isRestrictedMinor ? 'teen-restricted' : 'adult-allowed',
    });
  });

  app.get('/api/catalog/:id', (req: Request, res: Response) => {
    const requestedId = String(req.params.id || '').trim().toLowerCase();
    const item = CATALOG.find((m) => m.id.toLowerCase() === requestedId);
    if (!item) {
      res.status(404).json({ ok: false, code: 'NOT_FOUND', message: 'Title not found.' });
      return;
    }

    const user = getAuthenticatedUser(req);
    const isRestrictedMinor = Boolean(user && user.ageVerified && !user.isAdult);
    if (isRestrictedMinor && isMediaRestrictedForMinor(item)) {
      res.status(403).json({
        ok: false,
        code: 'AGE_RESTRICTED',
        message: 'This title is restricted for viewers under 18.',
      });
      return;
    }

    res.json({ ok: true, item });
  });

  // ---------------------------------------------------------------------------
  // Vite Dev Middleware OR Production Static Files
  // ---------------------------------------------------------------------------
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ ok: false, code: 'NOT_FOUND', message: 'API route not found.' });
        return;
      }
      const indexHtml = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexHtml) && indexHtml.startsWith(distDir + path.sep)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FENZO server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
