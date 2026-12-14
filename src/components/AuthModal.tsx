import React, { useEffect, useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, User, X } from 'lucide-react';
import { Language, UserAccount } from '../types/streaming';
import { UI_COPY } from '../i18n/translations';
import { FenzoWordmark } from './FenzoWordmark';
import { MagneticButton } from './ui/MagneticButton';

interface AuthModalProps {
  language: Language;
  currentAccount: UserAccount;
  initialMode?: 'signin' | 'register';
  onClose: () => void;
  onSubmitAccount: (account: UserAccount, mode: 'signin' | 'register') => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  language,
  currentAccount,
  initialMode = 'signin',
  onClose,
  onSubmitAccount,
}) => {
  const copy = UI_COPY[language].auth;
  const [mode, setMode] = useState<'signin' | 'register'>(initialMode);
  const [name, setName] = useState(currentAccount.isSignedIn ? currentAccount.name : '');
  const [email, setEmail] = useState(currentAccount.isSignedIn ? currentAccount.email : '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedName = name.trim();
    if (!trimmedEmail.includes('@') || password.trim().length < 6) {
      setError(copy.errorMissing);
      return;
    }
    if (mode === 'register' && trimmedName.length < 2) {
      setError(copy.errorMissing);
      return;
    }
    const derivedName =
      trimmedName ||
      trimmedEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase());

    onSubmitAccount(
      {
        name: derivedName,
        email: trimmedEmail,
        isSignedIn: true,
      },
      mode
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fenzo-auth-title"
      className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="fenzo-modal-panel relative w-full max-w-md overflow-hidden rounded-3xl p-6 sm:p-8"
      >
        {/* Electric Blue specular top edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#9D9FA8]/75 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 inset-x-0 mx-auto h-48 w-72 rounded-full bg-[#3E414A]/22 blur-3xl"
        />

        <div className="relative flex items-center justify-between gap-4">
          <FenzoWordmark variant="mark" size="md" />
          <MagneticButton
            variant="custom"
            magneticStrength="subtle"
            onClick={onClose}
            aria-label={UI_COPY[language].player.close}
            className="fenzo-btn fenzo-btn-icon h-10 w-10"
          >
            <X className="h-4 w-4" />
          </MagneticButton>
        </div>

        {/* Mode Switcher */}
        <div className="relative mt-6 grid grid-cols-2 gap-1.5 rounded-[12px] bg-[#101114] p-1.5 border border-[#9D9FA8]/25">
          <MagneticButton
            variant="custom"
            magneticStrength="subtle"
            onClick={() => {
              setMode('signin');
              setError('');
            }}
            className={`fenzo-btn fenzo-btn-chip fenzo-btn-on-dark min-h-[40px] text-xs sm:text-sm ${
              mode === 'signin' ? 'is-active' : ''
            }`}
          >
            {copy.signInTab}
          </MagneticButton>
          <MagneticButton
            variant="custom"
            magneticStrength="subtle"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`fenzo-btn fenzo-btn-chip fenzo-btn-on-dark min-h-[40px] text-xs sm:text-sm ${
              mode === 'register' ? 'is-active' : ''
            }`}
          >
            {copy.registerTab}
          </MagneticButton>
        </div>

        <div className="relative mt-6">
          <h2 id="fenzo-auth-title" className="text-xl sm:text-2xl font-bold tracking-tight text-[#101114] dark:text-[#F5F5F7]">
            {mode === 'signin' ? copy.welcomeBack : copy.createAccountTitle}
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#191A1F] dark:text-[#9D9FA8] leading-relaxed">
            {mode === 'signin' ? copy.subtitleSignIn : copy.subtitleRegister}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="relative mt-6 space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="fenzo-auth-name" className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8] mb-1.5">
                {copy.fullName}
              </label>
              <div className="relative flex items-center">
                <User className="pointer-events-none absolute start-3.5 h-4 w-4 text-[#3E414A] dark:text-[#C4C8D0]" />
                <input
                  id="fenzo-auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={copy.fullNamePlaceholder}
                  className="fenzo-input h-12 w-full rounded-xl ps-10 pe-4 text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="fenzo-auth-email" className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8] mb-1.5">
              {copy.email}
            </label>
            <div className="relative flex items-center">
              <Mail className="pointer-events-none absolute start-3.5 h-4 w-4 text-[#3E414A] dark:text-[#C4C8D0]" />
              <input
                id="fenzo-auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={copy.emailPlaceholder}
                className="fenzo-input h-12 w-full rounded-xl ps-10 pe-4 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="fenzo-auth-password" className="block text-xs font-semibold text-[#191A1F] dark:text-[#9D9FA8] mb-1.5">
              {copy.password}
            </label>
            <div className="relative flex items-center">
              <Lock className="pointer-events-none absolute start-3.5 h-4 w-4 text-[#3E414A] dark:text-[#C4C8D0]" />
              <input
                id="fenzo-auth-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={copy.passwordPlaceholder}
                className="fenzo-input h-12 w-full rounded-xl ps-10 pe-11 text-sm"
              />
              <MagneticButton
                variant="custom"
                magneticStrength="subtle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
                className="fenzo-btn fenzo-btn-icon !absolute end-1.5 h-9 w-9"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </MagneticButton>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-semibold text-[#101114] dark:text-[#70E000] bg-[#70E000]/15 dark:bg-[#101114] ring-1 ring-[#70E000]/55 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          <MagneticButton
            type="submit"
            variant="custom"
            magneticStrength="strong"
            className="fenzo-btn fenzo-btn-primary w-full min-h-[48px] px-5 py-2.5 text-sm font-bold rounded-[12px]"
          >
            <span>{mode === 'signin' ? copy.signInCta : copy.registerCta}</span>
            <ArrowRight className="fenzo-btn-arrow h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </MagneticButton>
        </form>
      </div>
    </div>
  );
};
