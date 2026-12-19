export type AuthFlowMode = 'register' | 'login';

export type RegisterStep =
  | 'info'
  | 'verify'
  | 'welcome'
  | 'age'
  | 'ready';

export type LoginStep = 'phone' | 'verify';

export type AuthStep = RegisterStep | LoginStep;

export interface CountryCodeOption {
  iso: string;
  dialCode: string;
  name: {
    ar: string;
    en: string;
    fa: string;
  };
  example: string;
  minDigits: number;
  maxDigits: number;
  /** Optional regex matched against the normalized national digits (without leading 0). */
  nationalPattern?: RegExp;
}

export interface AuthProviderStatus {
  smsConfigured: boolean;
  providerName: string | null;
  requiresBackendSmsSetup: boolean;
}

export interface AuthenticatedAccountPayload {
  id: string;
  name: string;
  maskedPhone: string;
  isPhoneVerified: boolean;
  ageVerified: boolean;
  isAdult: boolean;
  contentPolicy: 'adult-allowed' | 'teen-restricted';
  onboardingCompleted: boolean;
  termsAcceptedAt: string | null;
  privacyAcceptedAt: string | null;
  planId?: 'standard' | 'cinema' | 'signature';
  createdAt: string;
}

export interface AuthApiError {
  ok: false;
  code:
    | 'SMS_PROVIDER_NOT_CONFIGURED'
    | 'INVALID_PHONE'
    | 'INVALID_NAME'
    | 'INVALID_OTP'
    | 'INVALID_DOB'
    | 'CONSENT_REQUIRED'
    | 'RATE_LIMITED'
    | 'ACCOUNT_NOT_FOUND'
    | 'ACCOUNT_EXISTS'
    | 'UNAUTHORIZED'
    | 'AGE_RESTRICTED'
    | 'OTP_EXPIRED'
    | 'MAX_ATTEMPTS'
    | 'SERVER_ERROR';
  message: string;
  retryAfterSeconds?: number;
}

export interface RequestOtpResult {
  ok: true;
  challengeId: string;
  maskedPhone: string;
  expiresInSeconds: number;
  resendCooldownSeconds: number;
  mode: AuthFlowMode;
}

export interface VerifyOtpResult {
  ok: true;
  sessionToken: string;
  account: AuthenticatedAccountPayload;
  isNewAccount: boolean;
}

export interface CompleteOnboardingResult {
  ok: true;
  account: AuthenticatedAccountPayload;
}

export type LegalTopic = 'terms' | 'privacy';
