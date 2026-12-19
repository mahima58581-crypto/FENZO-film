import React from 'react';
import { Language, UserAccount } from '../types/streaming';
import { AuthenticatedAccountPayload } from '../features/auth/types/authTypes';
import { FenzoAuthModal } from '../features/auth/components/FenzoAuthModal';

interface AuthModalProps {
  language: Language;
  currentAccount: UserAccount;
  initialMode?: 'signin' | 'register';
  onClose: () => void;
  onChangeLanguage?: (lang: Language) => void;
  onSubmitAccount: (
    account: UserAccount,
    mode: 'signin' | 'register',
    options?: { isNewRegistration?: boolean; payload?: AuthenticatedAccountPayload }
  ) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  language,
  currentAccount,
  initialMode = 'register',
  onClose,
  onChangeLanguage,
  onSubmitAccount,
}) => {
  return (
    <FenzoAuthModal
      language={language}
      currentAccount={currentAccount}
      initialMode={initialMode}
      onClose={onClose}
      onChangeLanguage={onChangeLanguage}
      onAuthComplete={(payload, { isNewRegistration }) => {
        onSubmitAccount(
          {
            id: payload.id,
            name: payload.name,
            email: '',
            maskedPhone: payload.maskedPhone,
            isPhoneVerified: payload.isPhoneVerified,
            ageVerified: payload.ageVerified,
            isAdult: payload.isAdult,
            contentPolicy: payload.contentPolicy,
            onboardingCompleted: payload.onboardingCompleted,
            isSignedIn: true,
            planId: payload.planId ?? currentAccount.planId,
          },
          isNewRegistration ? 'register' : 'signin',
          { isNewRegistration, payload }
        );
      }}
    />
  );
};
