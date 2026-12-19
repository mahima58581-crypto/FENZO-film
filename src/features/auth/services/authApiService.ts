import { MediaItem } from '../../../types/streaming';
import {
  AuthApiError,
  AuthFlowMode,
  AuthProviderStatus,
  AuthenticatedAccountPayload,
  CompleteOnboardingResult,
  RequestOtpResult,
  VerifyOtpResult,
} from '../types/authTypes';

/**
 * In-memory session token store.
 * Sensitive credentials, phone numbers, DOBs, and bearer tokens are NEVER stored
 * in localStorage or sessionStorage.
 */
let memorySessionToken: string | null = null;

export function getAuthSessionToken(): string | null {
  return memorySessionToken;
}

export function setAuthSessionToken(token: string | null): void {
  memorySessionToken = token;
}

function authHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...extra,
  };
  if (memorySessionToken) {
    headers.Authorization = `Bearer ${memorySessionToken}`;
  }
  return headers;
}

async function parseJsonSafe<T>(resp: Response): Promise<T | null> {
  try {
    return (await resp.json()) as T;
  } catch {
    return null;
  }
}

export const authApiService = {
  async getProviderStatus(): Promise<AuthProviderStatus> {
    try {
      const resp = await fetch('/api/auth/provider-status', {
        method: 'GET',
        headers: authHeaders(),
      });
      if (!resp.ok) {
        return {
          smsConfigured: false,
          providerName: null,
          requiresBackendSmsSetup: true,
        };
      }
      const data = await parseJsonSafe<AuthProviderStatus>(resp);
      return (
        data ?? {
          smsConfigured: false,
          providerName: null,
          requiresBackendSmsSetup: true,
        }
      );
    } catch {
      return {
        smsConfigured: false,
        providerName: null,
        requiresBackendSmsSetup: true,
      };
    }
  },

  async getSession(): Promise<{
    authenticated: boolean;
    account: AuthenticatedAccountPayload | null;
    smsConfigured: boolean;
  }> {
    try {
      const resp = await fetch('/api/auth/session', {
        method: 'GET',
        headers: authHeaders(),
      });
      if (!resp.ok) {
        return { authenticated: false, account: null, smsConfigured: false };
      }
      const data = await parseJsonSafe<{
        authenticated: boolean;
        account: AuthenticatedAccountPayload | null;
        smsConfigured: boolean;
      }>(resp);
      return data ?? { authenticated: false, account: null, smsConfigured: false };
    } catch {
      return { authenticated: false, account: null, smsConfigured: false };
    }
  },

  async requestOtp(params: {
    mode: AuthFlowMode | 'change-phone';
    dialCode: string;
    phone: string;
    fullName?: string;
    termsAccepted?: boolean;
    privacyAccepted?: boolean;
  }): Promise<RequestOtpResult | AuthApiError> {
    try {
      const resp = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(params),
      });
      const data = await parseJsonSafe<RequestOtpResult | AuthApiError>(resp);
      if (data) return data;
      return {
        ok: false,
        code: 'SERVER_ERROR',
        message: 'Unexpected response from verification server.',
      };
    } catch {
      return {
        ok: false,
        code: 'SERVER_ERROR',
        message: 'Unable to reach the verification service. Please try again.',
      };
    }
  },

  async verifyOtp(params: {
    challengeId: string;
    code: string;
  }): Promise<VerifyOtpResult | AuthApiError> {
    try {
      const resp = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(params),
      });
      const data = await parseJsonSafe<VerifyOtpResult | AuthApiError>(resp);
      if (data && data.ok) {
        memorySessionToken = data.sessionToken;
        return data;
      }
      return (
        data ?? {
          ok: false,
          code: 'SERVER_ERROR',
          message: 'Unable to verify code right now.',
        }
      );
    } catch {
      return {
        ok: false,
        code: 'SERVER_ERROR',
        message: 'Unable to reach the verification service.',
      };
    }
  },

  async completeOnboarding(params: {
    day: string;
    month: string;
    year: string;
    termsAccepted?: boolean;
    privacyAccepted?: boolean;
  }): Promise<CompleteOnboardingResult | AuthApiError> {
    try {
      const resp = await fetch('/api/auth/complete-onboarding', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(params),
      });
      const data = await parseJsonSafe<CompleteOnboardingResult | AuthApiError>(resp);
      if (data) return data;
      return {
        ok: false,
        code: 'SERVER_ERROR',
        message: 'Unable to save age verification right now.',
      };
    } catch {
      return {
        ok: false,
        code: 'SERVER_ERROR',
        message: 'Unable to reach the server.',
      };
    }
  },

  async logout(): Promise<void> {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: authHeaders(),
      });
    } catch {
      // Clear local memory session regardless
    } finally {
      memorySessionToken = null;
    }
  },

  async checkTitleAccess(idOrSlug: string): Promise<{
    allowed: boolean;
    code?: 'AGE_RESTRICTED' | 'NOT_FOUND' | 'SERVER_ERROR';
    item?: MediaItem;
  }> {
    try {
      const resp = await fetch(`/api/catalog/${encodeURIComponent(idOrSlug)}`, {
        method: 'GET',
        headers: authHeaders(),
      });
      if (resp.status === 403) {
        return { allowed: false, code: 'AGE_RESTRICTED' };
      }
      if (resp.status === 404) {
        return { allowed: false, code: 'NOT_FOUND' };
      }
      if (!resp.ok) {
        return { allowed: true, code: 'SERVER_ERROR' };
      }
      const data = await parseJsonSafe<{ ok: true; item: MediaItem }>(resp);
      return { allowed: true, item: data?.item };
    } catch {
      return { allowed: true, code: 'SERVER_ERROR' };
    }
  },
};
