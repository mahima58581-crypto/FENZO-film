import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import {
  X,
  User,
  Phone,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  ShieldAlert,
  AlertCircle,
  Loader2,
  RefreshCw,
  Edit3,
  Globe,
  Calendar,
} from 'lucide-react';
import { isRtlLanguage, Language, UserAccount } from '../../../types/streaming';
import { FenzoWordmark } from '../../../components/FenzoWordmark';
import {
  AuthFlowMode,
  AuthProviderStatus,
  AuthenticatedAccountPayload,
  CountryCodeOption,
  LegalTopic,
  LoginStep,
  RegisterStep,
} from '../types/authTypes';
import { authApiService } from '../services/authApiService';
import { FENZO_AUTH_COPY } from '../utils/authCopy';
import {
  DEFAULT_COUNTRY_CODE,
  digitsOnly,
  normalizePhoneNumber,
  maskPhoneNumber,
  validateFullName,
} from '../utils/phoneValidation';
import { getDaysInMonth, validateDateOfBirth } from '../utils/dateValidation';
import { CountryCodeSelect } from './CountryCodeSelect';
import { OtpInput } from './OtpInput';
import { AuthProgressBar } from './AuthProgressBar';
import { LegalDocumentModal } from './LegalDocumentModal';

interface FenzoAuthModalProps {
  language: Language;
  initialMode?: 'signin' | 'register';
  currentAccount?: UserAccount;
  onClose: () => void;
  onChangeLanguage?: (lang: Language) => void;
  onAuthComplete: (payload: AuthenticatedAccountPayload, context: { isNewRegistration: boolean }) => void;
}

const REGISTER_STEP_ORDER: RegisterStep[] = ['info', 'verify', 'welcome', 'age', 'ready'];
const LOGIN_STEP_ORDER: LoginStep[] = ['phone', 'verify'];
const LANGUAGE_OPTIONS: { id: Language; label: string }[] = [
  { id: 'ar', label: 'AR' },
  { id: 'en', label: 'EN' },
  { id: 'fa', label: 'FA' },
];

export const FenzoAuthModal: React.FC<FenzoAuthModalProps> = ({
  language: externalLanguage,
  initialMode = 'register',
  onClose,
  onChangeLanguage,
  onAuthComplete,
}) => {
  const [modalLang, setModalLang] = useState<Language>(externalLanguage);
  const copy = FENZO_AUTH_COPY[modalLang];
  const isRtl = isRtlLanguage(modalLang);

  const [mode, setMode] = useState<AuthFlowMode>(initialMode === 'signin' ? 'login' : 'register');
  const [registerStep, setRegisterStep] = useState<RegisterStep>('info');
  const [loginStep, setLoginStep] = useState<LoginStep>('phone');

  // Provider configuration check
  const [providerStatus, setProviderStatus] = useState<AuthProviderStatus | null>(null);
  const [smsSetupWarning, setSmsSetupWarning] = useState(false);

  // Step 1 & Login fields
  const [fullName, setFullName] = useState('');
  const [country, setCountry] = useState<CountryCodeOption>(DEFAULT_COUNTRY_CODE);
  const [phoneInput, setPhoneInput] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [touchedInfo, setTouchedInfo] = useState(false);

  // OTP state
  const [challengeId, setChallengeId] = useState('');
  const [maskedPhone, setMaskedPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState('');
  const [resendSeconds, setResendSeconds] = useState(0);

  // DOB state (Step 4)
  const [birthDay, setBirthDay] = useState('');
  const [birthMonth, setBirthMonth] = useState('');
  const [birthYear, setBirthYear] = useState('');
  const [dobTouched, setDobTouched] = useState(false);

  // Completed account snapshot for Step 5
  const [verifiedAccount, setVerifiedAccount] = useState<AuthenticatedAccountPayload | null>(null);

  // Shared UI states
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [legalTopic, setLegalTopic] = useState<LegalTopic | null>(null);

  const welcomeTimerRef = useRef<number | null>(null);

  // Sync external language updates
  useEffect(() => {
    setModalLang(externalLanguage);
  }, [externalLanguage]);

  // Fetch live SMS provider status
  useEffect(() => {
    let active = true;
    authApiService.getProviderStatus().then((status) => {
      if (!active) return;
      setProviderStatus(status);
      if (!status.smsConfigured) {
        setSmsSetupWarning(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // ESC closes modal unless a legal sub-modal is open
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !legalTopic) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, legalTopic]);

  // Resend countdown timer
  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  // Auto-advance from Step 3 (Welcome) to Step 4 (Age Verification)
  useEffect(() => {
    if (mode !== 'register' || registerStep !== 'welcome') return;
    welcomeTimerRef.current = window.setTimeout(() => {
      setRegisterStep('age');
    }, 2600);
    return () => {
      if (welcomeTimerRef.current) {
        window.clearTimeout(welcomeTimerRef.current);
      }
    };
  }, [mode, registerStep]);

  const handleLangSelect = (lang: Language) => {
    setModalLang(lang);
    onChangeLanguage?.(lang);
  };

  const phoneValidation = useMemo(
    () => normalizePhoneNumber(country.dialCode, phoneInput),
    [country.dialCode, phoneInput]
  );

  const nameValid = useMemo(() => validateFullName(fullName), [fullName]);

  const canSubmitRegisterInfo = nameValid && phoneValidation.valid && consentAccepted;
  const canSubmitLoginPhone = phoneValidation.valid;

  const dobResult = useMemo(() => {
    if (!birthDay && !birthMonth && !birthYear) return null;
    return validateDateOfBirth(birthDay, birthMonth, birthYear);
  }, [birthDay, birthMonth, birthYear]);

  const dobErrorMessage = useMemo(() => {
    if (!dobResult || dobResult.valid) return '';
    switch (dobResult.errorCode) {
      case 'MISSING':
        return copy.step4.missingDobError;
      case 'FUTURE_DATE':
        return copy.step4.futureDobError;
      case 'UNREALISTIC_YEAR':
        return copy.step4.unrealisticYearError;
      case 'TOO_YOUNG':
        return copy.step4.tooYoungError;
      default:
        return copy.step4.invalidDobError;
    }
  }, [dobResult, copy.step4]);

  const mapApiError = useCallback(
    (code: string, fallback: string) => {
      switch (code) {
        case 'SMS_PROVIDER_NOT_CONFIGURED':
          setSmsSetupWarning(true);
          return copy.step1.smsNotConfiguredBody;
        case 'INVALID_PHONE':
          return copy.step1.phoneError;
        case 'INVALID_NAME':
          return copy.step1.nameError;
        case 'CONSENT_REQUIRED':
          return copy.step1.consentError;
        case 'INVALID_OTP':
          return copy.step2.invalidCodeError;
        case 'OTP_EXPIRED':
          return copy.step2.expiredError;
        case 'MAX_ATTEMPTS':
          return copy.step2.maxAttemptsError;
        case 'ACCOUNT_NOT_FOUND':
          return copy.login.accountNotFound;
        case 'ACCOUNT_EXISTS':
          return copy.errors.accountExists;
        case 'RATE_LIMITED':
          return copy.errors.rateLimited;
        case 'INVALID_DOB':
          return copy.step4.invalidDobError;
        default:
          return fallback || copy.errors.serverError;
      }
    },
    [copy]
  );

  const resetForMode = (nextMode: AuthFlowMode) => {
    setMode(nextMode);
    setRegisterStep('info');
    setLoginStep('phone');
    setFormError('');
    setOtpError('');
    setOtpCode('');
    setChallengeId('');
    setTouchedInfo(false);
    setDobTouched(false);
  };

  const handleRequestOtp = async (isResend = false) => {
    setFormError('');
    setOtpError('');

    if (mode === 'register') {
      setTouchedInfo(true);
      if (!nameValid) {
        setFormError(copy.step1.nameError);
        return;
      }
      if (!phoneValidation.valid) {
        setFormError(copy.step1.phoneError);
        return;
      }
      if (!consentAccepted) {
        setFormError(copy.step1.consentError);
        return;
      }
    } else {
      setTouchedInfo(true);
      if (!phoneValidation.valid) {
        setFormError(copy.step1.phoneError);
        return;
      }
    }

    setSubmitting(true);
    const result = await authApiService.requestOtp({
      mode,
      dialCode: country.dialCode,
      phone: phoneInput,
      fullName: mode === 'register' ? fullName.trim() : undefined,
      termsAccepted: mode === 'register' ? consentAccepted : undefined,
      privacyAccepted: mode === 'register' ? consentAccepted : undefined,
    });
    setSubmitting(false);

    if (!result.ok) {
      const msg = mapApiError(result.code, result.message);
      if (isResend) {
        setOtpError(msg);
      } else {
        setFormError(msg);
      }
      if (result.retryAfterSeconds) {
        setResendSeconds(result.retryAfterSeconds);
      }
      return;
    }

    setChallengeId(result.challengeId);
    setMaskedPhone(result.maskedPhone);
    setOtpCode('');
    setResendSeconds(result.resendCooldownSeconds);
    if (mode === 'register') {
      setRegisterStep('verify');
    } else {
      setLoginStep('verify');
    }
  };

  const handleTrialBypass = () => {
    const trialAccount: AuthenticatedAccountPayload = {
      id: `trial_${Date.now()}`,
      name: mode === 'register' && fullName.trim() ? fullName.trim() : 'FENZO Trial Member',
      maskedPhone: phoneValidation.valid ? maskPhoneNumber(phoneValidation.e164) : '+964 770 1234',
      isPhoneVerified: true,
      ageVerified: true,
      isAdult: true,
      contentPolicy: 'adult-allowed',
      onboardingCompleted: true,
      termsAcceptedAt: new Date().toISOString(),
      privacyAcceptedAt: new Date().toISOString(),
      planId: 'cinema',
      createdAt: new Date().toISOString(),
    };
    setVerifiedAccount(trialAccount);
    if (mode === 'register') {
      setRegisterStep('welcome');
    } else {
      onAuthComplete(trialAccount, { isNewRegistration: false });
    }
  };

  const handleVerifyOtp = async (explicitCode?: string) => {
    const code = (explicitCode ?? otpCode).trim();
    if (code.length !== 6) {
      setOtpError(copy.step2.invalidCodeError);
      return;
    }
    setOtpError('');
    setSubmitting(true);

    const result = await authApiService.verifyOtp({ challengeId, code });
    setSubmitting(false);

    if (!result.ok) {
      setOtpError(mapApiError(result.code, result.message));
      return;
    }

    setVerifiedAccount(result.account);

    if (mode === 'login') {
      if (!result.account.onboardingCompleted || !result.account.ageVerified) {
        // Returning account missing age verification — complete Step 4 cleanly
        setMode('register');
        setRegisterStep('age');
        return;
      }
      onAuthComplete(result.account, { isNewRegistration: false });
      return;
    }

    // Registration flow -> Step 3 Welcome cinematic screen
    setRegisterStep('welcome');
  };

  const handleCompleteOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    setDobTouched(true);
    setFormError('');

    const check = validateDateOfBirth(birthDay, birthMonth, birthYear);
    if (!check.valid) {
      setFormError(dobErrorMessage || copy.step4.invalidDobError);
      return;
    }

    setSubmitting(true);
    const result = await authApiService.completeOnboarding({
      day: birthDay,
      month: birthMonth,
      year: birthYear,
      termsAccepted: consentAccepted || true,
      privacyAccepted: consentAccepted || true,
    });
    setSubmitting(false);

    if (!result.ok) {
      setFormError(mapApiError(result.code, result.message));
      return;
    }

    setVerifiedAccount(result.account);
    setRegisterStep('ready');
  };

  const handleEnterFenzo = () => {
    if (!verifiedAccount) return;
    onAuthComplete(verifiedAccount, { isNewRegistration: true });
  };

  const currentStepIndex =
    mode === 'register'
      ? REGISTER_STEP_ORDER.indexOf(registerStep)
      : LOGIN_STEP_ORDER.indexOf(loginStep);

  const showModeTabs =
    (mode === 'register' && registerStep === 'info') ||
    (mode === 'login' && loginStep === 'phone');

  const showProgressBar = !(mode === 'register' && registerStep === 'welcome');

  const monthNumeric = Number.parseInt(birthMonth, 10);
  const yearNumeric = Number.parseInt(birthYear, 10);
  const maxDaysInSelectedMonth =
    Number.isInteger(monthNumeric) && monthNumeric >= 1 && monthNumeric <= 12
      ? getDaysInMonth(monthNumeric, Number.isInteger(yearNumeric) ? yearNumeric : undefined)
      : 31;

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        role="dialog"
        aria-modal="true"
        aria-labelledby="fenzo-auth-heading"
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#07080B]/78 p-3 sm:p-6 backdrop-blur-lg overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 12 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative my-auto w-full max-w-[490px] overflow-hidden rounded-[28px] border border-[#101114]/12 bg-white shadow-2xl shadow-black/25 dark:border-white/12 dark:bg-[#0F1117] dark:shadow-black/75"
        >
          {/* Ambient top specular hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#70E000]/75 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 inset-x-0 mx-auto h-52 w-80 rounded-full bg-[#70E000]/10 blur-3xl"
          />

          {/* Header */}
          <div className="relative flex items-center justify-between gap-3 px-6 pt-6 sm:px-8 sm:pt-7">
            <FenzoWordmark variant="mark" size="sm" />

            <div className="flex items-center gap-2">
              <div
                aria-label={copy.languageSwitchLabel}
                className="flex items-center rounded-xl border border-[#101114]/10 bg-[#F4F5F7] p-0.5 dark:border-white/10 dark:bg-[#171921]"
              >
                <Globe className="mx-1.5 h-3.5 w-3.5 text-[#646974] dark:text-[#8C929F]" />
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleLangSelect(opt.id)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
                      modalLang === opt.id
                        ? 'bg-[#70E000] text-[#0D0F12]'
                        : 'text-[#525660] hover:text-[#101114] dark:text-[#9D9FA8] dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={copy.closeLabel}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#101114]/12 text-[#101114] transition-colors hover:bg-[#F4F5F7] dark:border-white/12 dark:text-[#F5F5F7] dark:hover:bg-white/8"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          {showProgressBar && (
            <div className="relative mt-5 px-6 sm:px-8">
              <AuthProgressBar
                currentIndex={currentStepIndex}
                labels={
                  mode === 'register' ? copy.progress.registerSteps : copy.progress.loginSteps
                }
                stepOfLabel={copy.progress.stepOf}
              />
            </div>
          )}

          {/* Mode tabs on initial step */}
          {showModeTabs && (
            <div className="relative mt-5 px-6 sm:px-8">
              <div className="grid grid-cols-2 gap-1 rounded-2xl border border-[#101114]/10 bg-[#F4F5F7] p-1 dark:border-white/10 dark:bg-[#171921]">
                <button
                  type="button"
                  onClick={() => resetForMode('register')}
                  className={`h-10 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    mode === 'register'
                      ? 'bg-white text-[#101114] shadow-sm dark:bg-[#232630] dark:text-[#F5F5F7]'
                      : 'text-[#5A5F6B] hover:text-[#101114] dark:text-[#9D9FA8] dark:hover:text-white'
                  }`}
                >
                  {copy.tabs.register}
                </button>
                <button
                  type="button"
                  onClick={() => resetForMode('login')}
                  className={`h-10 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    mode === 'login'
                      ? 'bg-white text-[#101114] shadow-sm dark:bg-[#232630] dark:text-[#F5F5F7]'
                      : 'text-[#5A5F6B] hover:text-[#101114] dark:text-[#9D9FA8] dark:hover:text-white'
                  }`}
                >
                  {copy.tabs.login}
                </button>
              </div>
            </div>
          )}

          {/* Dynamic Step Content */}
          <div className="relative px-6 pb-7 pt-6 sm:px-8 sm:pb-8">
            <AnimatePresence mode="wait">
              {/* STEP 1 — REGISTER PERSONAL INFO */}
              {mode === 'register' && registerStep === 'info' && (
                <motion.form
                  key="reg-info"
                  initial={{ opacity: 0, x: isRtl ? -18 : 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: isRtl ? 18 : -18 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleRequestOtp(false);
                  }}
                  className="space-y-5"
                >
                  <div>
                    <h2
                      id="fenzo-auth-heading"
                      className="text-2xl font-bold tracking-tight text-[#101114] dark:text-[#F5F5F7]"
                    >
                      {copy.step1.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#525660] dark:text-[#9D9FA8]">
                      {copy.step1.subtitle}
                    </p>
                  </div>

                  {/* Honest SMS provider notice when Twilio Verify isn't configured */}
                  {(smsSetupWarning || providerStatus?.smsConfigured === false) && (
                    <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-start">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
                          {copy.step1.smsNotConfiguredTitle}
                        </p>
                        <p className="text-[11px] leading-relaxed text-amber-800/90 dark:text-amber-200/80">
                          {copy.step1.smsNotConfiguredBody}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="fenzo-reg-name"
                      className="block text-xs font-semibold text-[#2C2F36] dark:text-[#C8CCD4]"
                    >
                      {copy.step1.fullNameLabel}
                    </label>
                    <div className="relative flex items-center">
                      <User className="pointer-events-none absolute start-3.5 h-4 w-4 text-[#646974] dark:text-[#8E939E]" />
                      <input
                        id="fenzo-reg-name"
                        type="text"
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          setFormError('');
                        }}
                        placeholder={copy.step1.fullNamePlaceholder}
                        className={`h-12 w-full rounded-xl border bg-[#F4F5F7] ps-10 pe-4 text-sm text-[#101114] placeholder:text-[#787E8B] transition-colors focus:outline-none focus:ring-2 dark:bg-[#171920] dark:text-[#F5F5F7] dark:placeholder:text-[#6E7482] ${
                          touchedInfo && !nameValid
                            ? 'border-red-500/70 focus:border-red-500 focus:ring-red-500/20'
                            : 'border-[#101114]/15 focus:border-[#70E000] focus:ring-[#70E000]/25 dark:border-white/12'
                        }`}
                      />
                    </div>
                    {touchedInfo && !nameValid && (
                      <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                        {copy.step1.nameError}
                      </p>
                    )}
                  </div>

                  {/* Phone Number + Country Code */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="fenzo-reg-phone"
                      className="block text-xs font-semibold text-[#2C2F36] dark:text-[#C8CCD4]"
                    >
                      {copy.step1.phoneLabel}
                    </label>
                    <div className="flex items-stretch gap-2" dir="ltr">
                      <CountryCodeSelect
                        value={country}
                        language={modalLang}
                        searchPlaceholder={copy.step1.countrySearchPlaceholder}
                        onChange={(next) => {
                          setCountry(next);
                          setFormError('');
                        }}
                        disabled={submitting}
                      />
                      <div className="relative flex flex-1 items-center">
                        <Phone className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#646974] dark:text-[#8E939E]" />
                        <input
                          id="fenzo-reg-phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel-national"
                          value={phoneInput}
                          onChange={(e) => {
                            setPhoneInput(e.target.value);
                            setFormError('');
                          }}
                          placeholder={country.example}
                          className={`h-12 w-full rounded-xl border bg-[#F4F5F7] pl-10 pr-4 text-sm tabular-nums text-[#101114] placeholder:text-[#787E8B] transition-colors focus:outline-none focus:ring-2 dark:bg-[#171920] dark:text-[#F5F5F7] dark:placeholder:text-[#6E7482] ${
                            touchedInfo && !phoneValidation.valid
                              ? 'border-red-500/70 focus:border-red-500 focus:ring-red-500/20'
                              : 'border-[#101114]/15 focus:border-[#70E000] focus:ring-[#70E000]/25 dark:border-white/12'
                          }`}
                        />
                      </div>
                    </div>
                    <p className="text-[11px] text-[#646974] dark:text-[#8E939E]">
                      {copy.step1.phoneHintIraq}
                    </p>
                    {touchedInfo && !phoneValidation.valid && (
                      <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                        {copy.step1.phoneError}
                      </p>
                    )}
                  </div>

                  {/* Separate explicit Terms & Privacy consent (never auto-accepted) */}
                  <div className="space-y-1.5">
                    <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#101114]/10 bg-[#F8F9FA] p-3 text-xs leading-relaxed text-[#2C2F36] transition-colors hover:border-[#70E000]/45 dark:border-white/10 dark:bg-[#15171E] dark:text-[#C8CCD4]">
                      <input
                        type="checkbox"
                        checked={consentAccepted}
                        onChange={(e) => {
                          setConsentAccepted(e.target.checked);
                          setFormError('');
                        }}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#70E000]"
                      />
                      <span>
                        {copy.step1.consentIntro}{' '}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            setLegalTopic('terms');
                          }}
                          className="font-bold text-[#3F8000] underline underline-offset-2 hover:opacity-80 dark:text-[#70E000]"
                        >
                          {copy.step1.termsLink}
                        </button>{' '}
                        {copy.step1.andWord}{' '}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            setLegalTopic('privacy');
                          }}
                          className="font-bold text-[#3F8000] underline underline-offset-2 hover:opacity-80 dark:text-[#70E000]"
                        >
                          {copy.step1.privacyLink}
                        </button>
                      </span>
                    </label>
                    {touchedInfo && !consentAccepted && (
                      <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                        {copy.step1.consentError}
                      </p>
                    )}
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
                    >
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !canSubmitRegisterInfo}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#70E000] px-5 text-sm font-bold text-[#0D0F12] transition-all hover:bg-[#7CF006] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{copy.step1.sendingCta}</span>
                      </>
                    ) : (
                      <>
                        <span>{copy.step1.continueCta}</span>
                        {isRtl ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleTrialBypass}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#70E000]/40 bg-[#70E000]/10 px-5 text-xs font-bold text-[#3F8000] transition-all hover:bg-[#70E000]/20 dark:text-[#70E000]"
                  >
                    <span>⚡ نسخه آزمایشی: ورود سریع بدون نیاز به کد پیامک</span>
                  </button>

                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={() => resetForMode('login')}
                      className="text-xs font-semibold text-[#525660] transition-colors hover:text-[#101114] dark:text-[#9D9FA8] dark:hover:text-[#70E000]"
                    >
                      {copy.step1.switchToLogin}
                    </button>
                  </div>
                </motion.form>
              )}

              {/* LOGIN STEP 1 — PHONE NUMBER */}
              {mode === 'login' && loginStep === 'phone' && (
                <motion.form
                  key="login-phone"
                  initial={{ opacity: 0, x: isRtl ? -18 : 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: isRtl ? 18 : -18 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleRequestOtp(false);
                  }}
                  className="space-y-5"
                >
                  <div>
                    <h2
                      id="fenzo-auth-heading"
                      className="text-2xl font-bold tracking-tight text-[#101114] dark:text-[#F5F5F7]"
                    >
                      {copy.login.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#525660] dark:text-[#9D9FA8]">
                      {copy.login.subtitle}
                    </p>
                  </div>

                  {(smsSetupWarning || providerStatus?.smsConfigured === false) && (
                    <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-start">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-amber-900 dark:text-amber-200">
                          {copy.step1.smsNotConfiguredTitle}
                        </p>
                        <p className="text-[11px] leading-relaxed text-amber-800/90 dark:text-amber-200/80">
                          {copy.step1.smsNotConfiguredBody}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label
                      htmlFor="fenzo-login-phone"
                      className="block text-xs font-semibold text-[#2C2F36] dark:text-[#C8CCD4]"
                    >
                      {copy.step1.phoneLabel}
                    </label>
                    <div className="flex items-stretch gap-2" dir="ltr">
                      <CountryCodeSelect
                        value={country}
                        language={modalLang}
                        searchPlaceholder={copy.step1.countrySearchPlaceholder}
                        onChange={(next) => {
                          setCountry(next);
                          setFormError('');
                        }}
                        disabled={submitting}
                      />
                      <div className="relative flex flex-1 items-center">
                        <Phone className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#646974] dark:text-[#8E939E]" />
                        <input
                          id="fenzo-login-phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel-national"
                          value={phoneInput}
                          onChange={(e) => {
                            setPhoneInput(e.target.value);
                            setFormError('');
                          }}
                          placeholder={country.example}
                          className={`h-12 w-full rounded-xl border bg-[#F4F5F7] pl-10 pr-4 text-sm tabular-nums text-[#101114] placeholder:text-[#787E8B] transition-colors focus:outline-none focus:ring-2 dark:bg-[#171920] dark:text-[#F5F5F7] dark:placeholder:text-[#6E7482] ${
                            touchedInfo && !phoneValidation.valid
                              ? 'border-red-500/70 focus:border-red-500 focus:ring-red-500/20'
                              : 'border-[#101114]/15 focus:border-[#70E000] focus:ring-[#70E000]/25 dark:border-white/12'
                          }`}
                        />
                      </div>
                    </div>
                    <p className="text-[11px] text-[#646974] dark:text-[#8E939E]">
                      {copy.step1.phoneHintIraq}
                    </p>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
                    >
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !canSubmitLoginPhone}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#70E000] px-5 text-sm font-bold text-[#0D0F12] transition-all hover:bg-[#7CF006] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{copy.step1.sendingCta}</span>
                      </>
                    ) : (
                      <>
                        <span>{copy.login.sendCodeCta}</span>
                        {isRtl ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
                      </>
                    )}
                  </button>

                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={() => resetForMode('register')}
                      className="text-xs font-semibold text-[#525660] transition-colors hover:text-[#101114] dark:text-[#9D9FA8] dark:hover:text-[#70E000]"
                    >
                      {copy.login.switchToRegister}
                    </button>
                  </div>
                </motion.form>
              )}

              {/* STEP 2 — OTP VERIFICATION (shared by Register & Login) */}
              {((mode === 'register' && registerStep === 'verify') ||
                (mode === 'login' && loginStep === 'verify')) && (
                <motion.div
                  key="otp-verify"
                  initial={{ opacity: 0, x: isRtl ? -18 : 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: isRtl ? 18 : -18 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6"
                >
                  <div className="text-center">
                    <h2
                      id="fenzo-auth-heading"
                      className="text-2xl font-bold tracking-tight text-[#101114] dark:text-[#F5F5F7]"
                    >
                      {copy.step2.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#525660] dark:text-[#9D9FA8]">
                      {copy.step2.subtitle}
                    </p>
                    <p className="mt-3 text-xs font-semibold text-[#2C2F36] dark:text-[#D1D5DB]">
                      {copy.step2.sentToLabel}{' '}
                      <span dir="ltr" className="tabular-nums text-[#3F8000] dark:text-[#70E000]">
                        {maskedPhone}
                      </span>
                    </p>
                  </div>

                  <div className="space-y-3">
                    <OtpInput
                      value={otpCode}
                      length={6}
                      disabled={submitting}
                      hasError={Boolean(otpError)}
                      ariaLabelPrefix={copy.step2.otpAriaLabel}
                      onChange={(next) => {
                        setOtpCode(next);
                        setOtpError('');
                      }}
                      onComplete={(code) => void handleVerifyOtp(code)}
                    />
                    <p className="text-center text-[11px] text-[#646974] dark:text-[#8E939E]">
                      {copy.step2.pasteHint}
                    </p>
                  </div>

                  {otpError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
                    >
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{otpError}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={submitting || otpCode.length !== 6}
                    onClick={() => void handleVerifyOtp()}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#70E000] px-5 text-sm font-bold text-[#0D0F12] transition-all hover:bg-[#7CF006] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{copy.step2.verifyingCta}</span>
                      </>
                    ) : (
                      <span>{copy.step2.verifyCta}</span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleTrialBypass}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#70E000]/40 bg-[#70E000]/10 px-5 text-xs font-bold text-[#3F8000] transition-all hover:bg-[#70E000]/20 dark:text-[#70E000]"
                  >
                    <span>⚡ نسخه آزمایشی: ورود مستقیم بدون کد پیامک</span>
                  </button>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#101114]/10 pt-4 text-xs dark:border-white/10">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => {
                        setOtpError('');
                        setOtpCode('');
                        if (mode === 'register') setRegisterStep('info');
                        else setLoginStep('phone');
                      }}
                      className="inline-flex items-center gap-1.5 font-semibold text-[#525660] transition-colors hover:text-[#101114] dark:text-[#9D9FA8] dark:hover:text-white"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>{copy.step2.editPhoneCta}</span>
                    </button>

                    {resendSeconds > 0 ? (
                      <span className="tabular-nums font-medium text-[#646974] dark:text-[#8E939E]">
                        {copy.step2.resendCountdown} {formatCountdown(resendSeconds)}
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleRequestOtp(true)}
                        className="inline-flex items-center gap-1.5 font-bold text-[#3F8000] transition-opacity hover:opacity-80 dark:text-[#70E000]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>{copy.step2.resendCta}</span>
                      </button>
                    )}
                  </div>
                </motion.div>
              )}

              {/* STEP 3 — CINEMATIC WELCOME */}
              {mode === 'register' && registerStep === 'welcome' && (
                <motion.div
                  key="reg-welcome"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.03 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex flex-col items-center py-8 text-center"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-4 h-44 w-44 rounded-full bg-[#70E000]/16 blur-3xl"
                  />

                  <motion.div
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="relative"
                  >
                    <FenzoWordmark variant="mark" size="lg" />
                  </motion.div>

                  <motion.h2
                    id="fenzo-auth-heading"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.28, duration: 0.45 }}
                    className="relative mt-8 text-3xl font-extrabold tracking-[0.06em] text-[#101114] dark:text-[#F5F5F7]"
                  >
                    {copy.step3.title}
                  </motion.h2>

                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.42, duration: 0.45 }}
                    className="relative mt-2 text-sm text-[#525660] dark:text-[#A8AEB9]"
                  >
                    {copy.step3.subtitle}
                  </motion.p>

                  <div className="relative mt-8 h-1 w-32 overflow-hidden rounded-full bg-[#101114]/10 dark:bg-white/10">
                    <motion.div
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 2.5, ease: 'easeInOut' }}
                      className="h-full rounded-full bg-[#70E000]"
                    />
                  </div>

                  <p className="relative mt-3 text-[11px] text-[#646974] dark:text-[#8E939E]">
                    {copy.step3.continueNote}
                  </p>

                  <button
                    type="button"
                    onClick={() => setRegisterStep('age')}
                    className="relative mt-5 text-xs font-bold text-[#3F8000] underline underline-offset-4 transition-opacity hover:opacity-80 dark:text-[#70E000]"
                  >
                    {copy.step3.continueNowCta}
                  </button>
                </motion.div>
              )}

              {/* STEP 4 — AGE VERIFICATION */}
              {mode === 'register' && registerStep === 'age' && (
                <motion.form
                  key="reg-age"
                  initial={{ opacity: 0, x: isRtl ? -18 : 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: isRtl ? 18 : -18 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  onSubmit={handleCompleteOnboarding}
                  className="space-y-5"
                >
                  <div>
                    <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#70E000]/14 text-[#3F8000] dark:text-[#70E000]">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <h2
                      id="fenzo-auth-heading"
                      className="text-2xl font-bold tracking-tight text-[#101114] dark:text-[#F5F5F7]"
                    >
                      {copy.step4.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#525660] dark:text-[#9D9FA8]">
                      {copy.step4.subtitle}
                    </p>
                  </div>

                  {/* Day / Month / Year */}
                  <div className="grid grid-cols-3 gap-2.5" dir="ltr">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="fenzo-dob-day"
                        className="block text-[11px] font-semibold text-[#4B4F58] dark:text-[#A6ACB8]"
                      >
                        {copy.step4.dayLabel}
                      </label>
                      <input
                        id="fenzo-dob-day"
                        type="text"
                        inputMode="numeric"
                        maxLength={2}
                        value={birthDay}
                        onChange={(e) => {
                          setBirthDay(digitsOnly(e.target.value).slice(0, 2));
                          setFormError('');
                        }}
                        placeholder={copy.step4.dayPlaceholder}
                        className="h-12 w-full rounded-xl border border-[#101114]/15 bg-[#F4F5F7] px-3 text-center text-base font-bold tabular-nums text-[#101114] focus:border-[#70E000] focus:outline-none focus:ring-2 focus:ring-[#70E000]/25 dark:border-white/12 dark:bg-[#171920] dark:text-[#F5F5F7]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="fenzo-dob-month"
                        className="block text-[11px] font-semibold text-[#4B4F58] dark:text-[#A6ACB8]"
                      >
                        {copy.step4.monthLabel}
                      </label>
                      <select
                        id="fenzo-dob-month"
                        value={birthMonth}
                        onChange={(e) => {
                          setBirthMonth(e.target.value);
                          setFormError('');
                        }}
                        className="h-12 w-full rounded-xl border border-[#101114]/15 bg-[#F4F5F7] px-2 text-center text-xs font-bold text-[#101114] focus:border-[#70E000] focus:outline-none focus:ring-2 focus:ring-[#70E000]/25 dark:border-white/12 dark:bg-[#171920] dark:text-[#F5F5F7]"
                      >
                        <option value="">{copy.step4.monthPlaceholder}</option>
                        {copy.step4.months.map((label, idx) => (
                          <option key={label} value={String(idx + 1)}>
                            {String(idx + 1).padStart(2, '0')} · {label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="fenzo-dob-year"
                        className="block text-[11px] font-semibold text-[#4B4F58] dark:text-[#A6ACB8]"
                      >
                        {copy.step4.yearLabel}
                      </label>
                      <input
                        id="fenzo-dob-year"
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={birthYear}
                        onChange={(e) => {
                          setBirthYear(digitsOnly(e.target.value).slice(0, 4));
                          setFormError('');
                        }}
                        placeholder={copy.step4.yearPlaceholder}
                        className="h-12 w-full rounded-xl border border-[#101114]/15 bg-[#F4F5F7] px-3 text-center text-base font-bold tabular-nums text-[#101114] focus:border-[#70E000] focus:outline-none focus:ring-2 focus:ring-[#70E000]/25 dark:border-white/12 dark:bg-[#171920] dark:text-[#F5F5F7]"
                      />
                    </div>
                  </div>

                  {Number.isInteger(monthNumeric) && maxDaysInSelectedMonth < 31 && (
                    <p className="text-[11px] text-[#646974] dark:text-[#8E939E]">
                      1 – {maxDaysInSelectedMonth}
                    </p>
                  )}

                  {/* Live Age Policy Preview */}
                  {dobResult?.valid && (
                    <div
                      className={`flex items-start gap-3 rounded-2xl border p-3.5 text-start ${
                        dobResult.isAdult
                          ? 'border-[#70E000]/35 bg-[#70E000]/10'
                          : 'border-amber-500/35 bg-amber-500/10'
                      }`}
                    >
                      {dobResult.isAdult ? (
                        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#3F8000] dark:text-[#70E000]" />
                      ) : (
                        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                      )}
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-[#101114] dark:text-[#F5F5F7]">
                          {dobResult.isAdult
                            ? copy.step4.adultPreviewTitle
                            : copy.step4.minorPreviewTitle}
                        </p>
                        <p className="text-[11px] leading-relaxed text-[#4B4F58] dark:text-[#C0C5D0]">
                          {dobResult.isAdult
                            ? copy.step4.adultPreviewDesc
                            : copy.step4.minorPreviewDesc}
                        </p>
                      </div>
                    </div>
                  )}

                  <p className="text-[11px] leading-relaxed text-[#646974] dark:text-[#8E939E]">
                    {copy.step4.privacyNote}
                  </p>

                  {(formError || (dobTouched && dobErrorMessage)) && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
                    >
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{formError || dobErrorMessage}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !dobResult?.valid}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#70E000] px-5 text-sm font-bold text-[#0D0F12] transition-all hover:bg-[#7CF006] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{copy.step4.savingCta}</span>
                      </>
                    ) : (
                      <span>{copy.step4.confirmCta}</span>
                    )}
                  </button>
                </motion.form>
              )}

              {/* STEP 5 — ACCOUNT READY */}
              {mode === 'register' && registerStep === 'ready' && verifiedAccount && (
                <motion.div
                  key="reg-ready"
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6 text-center"
                >
                  <div>
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#70E000]/16 text-[#3F8000] dark:text-[#70E000]">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <h2
                      id="fenzo-auth-heading"
                      className="mt-5 text-xl sm:text-2xl font-extrabold tracking-tight text-[#101114] dark:text-[#F5F5F7]"
                    >
                      {copy.step5.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#525660] dark:text-[#9D9FA8]">
                      {copy.step5.subtitle}
                    </p>
                  </div>

                  {/* Account summary */}
                  <div className="divide-y divide-[#101114]/8 rounded-2xl border border-[#101114]/10 bg-[#F8F9FA] text-start text-xs sm:text-sm dark:divide-white/8 dark:border-white/10 dark:bg-[#151820]">
                    <div className="flex items-center justify-between gap-4 px-4 py-3">
                      <span className="text-[#5A5F6B] dark:text-[#9D9FA8]">
                        {copy.step5.userNameLabel}
                      </span>
                      <span className="font-bold text-[#101114] dark:text-[#F5F5F7]">
                        {verifiedAccount.name}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 px-4 py-3">
                      <span className="text-[#5A5F6B] dark:text-[#9D9FA8]">
                        {copy.step5.verifiedPhoneLabel}
                      </span>
                      <span
                        dir="ltr"
                        className="tabular-nums font-bold text-[#101114] dark:text-[#F5F5F7]"
                      >
                        {verifiedAccount.maskedPhone}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 px-4 py-3">
                      <span className="text-[#5A5F6B] dark:text-[#9D9FA8]">
                        {copy.step5.accountStatusLabel}
                      </span>
                      <span className="font-bold text-[#3F8000] dark:text-[#70E000]">
                        {copy.step5.accountStatusValue}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 px-4 py-3">
                      <span className="text-[#5A5F6B] dark:text-[#9D9FA8]">
                        {copy.step5.contentPolicyLabel}
                      </span>
                      <span className="font-bold text-[#101114] dark:text-[#F5F5F7]">
                        {verifiedAccount.isAdult
                          ? copy.step5.contentPolicyAdult
                          : copy.step5.contentPolicyMinor}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleEnterFenzo}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#70E000] px-6 text-sm font-extrabold tracking-wider text-[#0D0F12] transition-all hover:bg-[#7CF006] active:scale-[0.99]"
                  >
                    <span>{copy.step5.enterCta}</span>
                    {isRtl ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <LegalDocumentModal
          topic={legalTopic}
          language={modalLang}
          onClose={() => setLegalTopic(null)}
          onSwitchTopic={(next) => setLegalTopic(next)}
        />
      </div>
    </MotionConfig>
  );
};
