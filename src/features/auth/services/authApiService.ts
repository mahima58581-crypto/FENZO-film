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

let memorySessionToken: string | null = null;
let currentAccountStore: AuthenticatedAccountPayload | null = null;

export function getAuthSessionToken(): string | null {
  return memorySessionToken;
}

export function setAuthSessionToken(token: string | null): void {
  memorySessionToken = token;
}

export const authApiService = {
  async getProviderStatus(): Promise<AuthProviderStatus> {
    return {
      smsConfigured: false,
      providerName: null,
      requiresBackendSmsSetup: true,
    };
  },

  async getSession(): Promise<{
    authenticated: boolean;
    account: AuthenticatedAccountPayload | null;
    smsConfigured: boolean;
  }> {
    return {
      authenticated: Boolean(memorySessionToken && currentAccountStore),
      account: currentAccountStore,
      smsConfigured: false,
    };
  },

  async requestOtp(params: {
    mode: AuthFlowMode | 'change-phone';
    dialCode: string;
    phone: string;
    fullName?: string;
    termsAccepted?: boolean;
    privacyAccepted?: boolean;
  }): Promise<RequestOtpResult | AuthApiError> {
    const cleanPhone = params.phone.trim();
    if (cleanPhone.length < 7) {
      return {
        ok: false,
        code: 'INVALID_PHONE',
        message: 'Please enter a valid phone number.',
      };
    }
    const masked = `${params.dialCode} ••• ••• ${cleanPhone.slice(-4)}`;
    return {
      ok: true,
      challengeId: `ch_${Date.now()}`,
      maskedPhone: masked,
      expiresInSeconds: 300,
      resendCooldownSeconds: 60,
      mode: params.mode === 'login' ? 'login' : 'register',
    };
  },

  async verifyOtp(params: {
    challengeId: string;
    code: string;
  }): Promise<VerifyOtpResult | AuthApiError> {
    const token = `tok_${Date.now()}`;
    memorySessionToken = token;

    const account: AuthenticatedAccountPayload = currentAccountStore || {
      id: `usr_${Date.now()}`,
      name: 'FENZO Member',
      maskedPhone: '+964 770 1234',
      isPhoneVerified: true,
      ageVerified: false,
      isAdult: false,
      contentPolicy: 'teen-restricted',
      onboardingCompleted: false,
      termsAcceptedAt: new Date().toISOString(),
      privacyAcceptedAt: new Date().toISOString(),
      planId: 'cinema',
      createdAt: new Date().toISOString(),
    };
    currentAccountStore = account;

    return {
      ok: true,
      sessionToken: token,
      account,
      isNewAccount: true,
    };
  },

  async completeOnboarding(params: {
    day: string;
    month: string;
    year: string;
    termsAccepted?: boolean;
    privacyAccepted?: boolean;
  }): Promise<CompleteOnboardingResult | AuthApiError> {
    const yearNum = Number.parseInt(params.year, 10) || 2000;
    const isAdult = new Date().getUTCFullYear() - yearNum >= 18;

    if (currentAccountStore) {
      currentAccountStore.ageVerified = true;
      currentAccountStore.isAdult = isAdult;
      currentAccountStore.contentPolicy = isAdult ? 'adult-allowed' : 'teen-restricted';
      currentAccountStore.onboardingCompleted = true;
    }

    return {
      ok: true,
      account: currentAccountStore || {
        id: `usr_${Date.now()}`,
        name: 'FENZO Member',
        maskedPhone: '+964 770 1234',
        isPhoneVerified: true,
        ageVerified: true,
        isAdult,
        contentPolicy: isAdult ? 'adult-allowed' : 'teen-restricted',
        onboardingCompleted: true,
        termsAcceptedAt: new Date().toISOString(),
        privacyAcceptedAt: new Date().toISOString(),
        planId: 'cinema',
        createdAt: new Date().toISOString(),
      },
    };
  },

  async logout(): Promise<void> {
    memorySessionToken = null;
    currentAccountStore = null;
  },

  async checkTitleAccess(idOrSlug: string): Promise<{
    allowed: boolean;
    code?: 'AGE_RESTRICTED' | 'NOT_FOUND' | 'SERVER_ERROR';
    item?: MediaItem;
  }> {
    return { allowed: true };
  },
};
