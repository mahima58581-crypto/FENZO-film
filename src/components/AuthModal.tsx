import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, User, X } from 'lucide-react';
import { Language, UserAccount } from '../types/streaming';
import { UI_COPY } from '../i18n/translations';
import { FenzoWordmark } from './FenzoWordmark';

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A1020]/88 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-gradient-to-b from-[#081A38] to-[#0A1020] p-6 sm:p-8 shadow-2xl ring-1 ring-[#FFD000]/30"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 start-1/2 -translate-x-1/2 h-48 w-72 rounded-full bg-[#FFD000]/16 blur-3xl"
        />

        <div className="relative flex items-center justify-between gap-4">
          <FenzoWordmark variant="mark" size="md" />
          <button
            type="button"
            onClick={onClose}
            aria-label={UI_COPY[language].player.close}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A1020] text-[#A9B6CA] hover:bg-[#FFD000] hover:text-[#081A38] ring-1 ring-[#12366A] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="relative mt-6 grid grid-cols-2 rounded-xl bg-[#0A1020] p-1 ring-1 ring-[#12366A]">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError('');
            }}
            className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              mode === 'signin'
                ? 'bg-[#FFD000] text-[#081A38]'
                : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
            }`}
          >
            {copy.signInTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-[#FFD000] text-[#081A38]'
                : 'text-[#A9B6CA] hover:text-[#F8FAFC]'
            }`}
          >
            {copy.registerTab}
          </button>
        </div>

        <div className="relative mt-6">
          <h2 id="fenzo-auth-title" className="text-xl sm:text-2xl font-bold tracking-tight text-[#F8FAFC]">
            {mode === 'signin' ? copy.welcomeBack : copy.createAccountTitle}
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#A9B6CA] leading-relaxed">
            {mode === 'signin' ? copy.subtitleSignIn : copy.subtitleRegister}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="relative mt-6 space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="fenzo-auth-name" className="block text-xs font-medium text-[#A9B6CA] mb-1.5">
                {copy.fullName}
              </label>
              <div className="relative flex items-center">
                <User className="pointer-events-none absolute start-3.5 h-4 w-4 text-[#FFD000]/80" />
                <input
                  id="fenzo-auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={copy.fullNamePlaceholder}
                  className="h-12 w-full rounded-xl bg-[#0A1020] ps-10 pe-4 text-sm text-[#F8FAFC] placeholder-[#A9B6CA]/60 ring-1 ring-[#12366A] focus:outline-none focus:ring-2 focus:ring-[#FFD000] transition-all"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="fenzo-auth-email" className="block text-xs font-medium text-[#A9B6CA] mb-1.5">
              {copy.email}
            </label>
            <div className="relative flex items-center">
              <Mail className="pointer-events-none absolute start-3.5 h-4 w-4 text-[#FFD000]/80" />
              <input
                id="fenzo-auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={copy.emailPlaceholder}
                className="h-12 w-full rounded-xl bg-[#0A1020] ps-10 pe-4 text-sm text-[#F8FAFC] placeholder-[#A9B6CA]/60 ring-1 ring-[#12366A] focus:outline-none focus:ring-2 focus:ring-[#FFD000] transition-all"
              />
            </div>
          </div>

          <div>
            <label htmlFor="fenzo-auth-password" className="block text-xs font-medium text-[#A9B6CA] mb-1.5">
              {copy.password}
            </label>
            <div className="relative flex items-center">
              <Lock className="pointer-events-none absolute start-3.5 h-4 w-4 text-[#FFD000]/80" />
              <input
                id="fenzo-auth-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={copy.passwordPlaceholder}
                className="h-12 w-full rounded-xl bg-[#0A1020] ps-10 pe-11 text-sm text-[#F8FAFC] placeholder-[#A9B6CA]/60 ring-1 ring-[#12366A] focus:outline-none focus:ring-2 focus:ring-[#FFD000] transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
                className="absolute end-2 flex h-9 w-9 items-center justify-center rounded-lg text-[#A9B6CA] hover:text-[#FFD000] transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#FFEB38] bg-[#12366A]/65 ring-1 ring-[#FFD000]/75 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#FFD000] to-[#FFEB38] hover:brightness-105 active:scale-[0.99] text-sm font-bold text-[#081A38] shadow-[0_10px_28px_-6px_rgba(255,208,0,0.5)] transition-all cursor-pointer"
          >
            {mode === 'signin' ? copy.signInCta : copy.registerCta}
          </button>
        </form>
      </div>
    </div>
  );
};
