import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Info,
  Loader2,
  Smartphone,
  Ticket,
  X,
} from 'lucide-react';
import {
  AccountPlanId,
  CheckoutStatus,
  PaymentMethodId,
  submitSubscriptionCheckout,
  SubscriptionPlanConfig,
} from '../../data/subscription';
import { Language, tText, UserAccount } from '../../types/streaming';
import { UI_COPY } from '../../i18n/translations';
import { FenzoWordmark } from '../FenzoWordmark';
import { PaymentSummary } from './PaymentSummary';

interface CheckoutModalProps {
  plan: SubscriptionPlanConfig | null;
  language: Language;
  account: UserAccount;
  onClose: () => void;
  onApplyPreviewPlan: (planId: AccountPlanId, planTitle: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  plan,
  language,
  account,
  onClose,
  onApplyPreviewPlan,
}) => {
  const copy = UI_COPY[language].premiumPage;
  const checkoutCopy = copy.checkout;
  const prefersReducedMotion = useReducedMotion();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('card_gateway');
  const [customerEmail, setCustomerEmail] = useState(account.email || '');
  const [promoCode, setPromoCode] = useState('');
  const [promoChecked, setPromoChecked] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [status, setStatus] = useState<CheckoutStatus>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');

  useEffect(() => {
    if (!plan) return;
    setCustomerEmail(account.email || '');
    setPromoCode('');
    setPromoChecked(false);
    setAcceptedTerms(true);
    setStatus('idle');
    setStatusMessage('');
  }, [plan, account.email]);

  useEffect(() => {
    if (!plan) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [plan, onClose]);

  if (!plan) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('processing');
    setStatusMessage('');

    const result = await submitSubscriptionCheckout({
      plan,
      paymentMethod,
      customerEmail,
      promoCode,
      acceptedTerms,
    });

    if (result.status === 'confirmed') {
      if (result.checkoutUrl) {
        setStatus('confirmed');
        setStatusMessage(tText(result.message, language));
      } else {
        onApplyPreviewPlan(plan.accountPlanId, tText(plan.title, language));
        setStatus('confirmed');
        setStatusMessage(tText(result.message, language));
      }
      return;
    }

    if (result.status === 'provider_required') {
      setStatus('provider_required');
      setStatusMessage(tText(result.message, language));
      return;
    }

    setStatus('error');
    setStatusMessage(tText(result.message, language));
  };

  const handleApplyPreview = () => {
    onApplyPreviewPlan(plan.accountPlanId, tText(plan.title, language));
    setStatus('confirmed');
    setStatusMessage(checkoutCopy.confirmedSubtitle);
  };

  const paymentMethods: {
    id: PaymentMethodId;
    label: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'card_gateway',
      label: checkoutCopy.methods.card_gateway,
      desc: checkoutCopy.methods.card_gateway_desc,
      icon: CreditCard,
    },
    {
      id: 'digital_wallet',
      label: checkoutCopy.methods.digital_wallet,
      desc: checkoutCopy.methods.digital_wallet_desc,
      icon: Smartphone,
    },
    {
      id: 'direct_billing',
      label: checkoutCopy.methods.direct_billing,
      desc: checkoutCopy.methods.direct_billing_desc,
      icon: Ticket,
    },
  ];

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="fenzo-checkout-heading"
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#050B16]/88 backdrop-blur-md p-3 sm:p-5 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative my-auto w-full max-w-3xl rounded-3xl bg-gradient-to-b from-[#081A38] to-[#050B16] p-5 sm:p-8 ring-1 ring-[#FFD000]/35 shadow-[0_32px_90px_-18px_rgba(5,11,22,0.98)]"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#12366A]">
            <div>
              <FenzoWordmark variant="mark" size="sm" />
              <h2
                id="fenzo-checkout-heading"
                className="mt-3 text-xl sm:text-2xl font-bold text-[#F8FAFC]"
              >
                {checkoutCopy.title}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#A9B6CA]">{checkoutCopy.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={checkoutCopy.cancelCta}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#050B16] text-[#A9B6CA] hover:bg-[#FFD000] hover:text-[#081A38] ring-1 ring-[#12366A] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {status === 'confirmed' ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFD000]/15 ring-1 ring-[#FFD000]/50 text-[#FFD000]">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-xl sm:text-2xl font-bold text-[#F8FAFC]">
                {checkoutCopy.confirmedTitle}
              </h3>
              <p className="mt-2 mx-auto max-w-md text-sm text-[#A9B6CA] leading-relaxed">
                {statusMessage || checkoutCopy.confirmedSubtitle}
              </p>
              <div className="mt-7 flex justify-center">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[46px] px-7 py-2.5 rounded-xl bg-gradient-to-r from-[#FFD000] to-[#FFEB38] text-sm font-bold text-[#081A38] cursor-pointer"
                >
                  {checkoutCopy.doneCta}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Customer Email, Payment Method & Promo */}
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <label
                    htmlFor="fenzo-checkout-email"
                    className="block text-xs font-semibold text-[#F8FAFC]"
                  >
                    {checkoutCopy.emailLabel}
                  </label>
                  <input
                    id="fenzo-checkout-email"
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder={checkoutCopy.emailPlaceholder}
                    className="mt-2 w-full min-h-[44px] rounded-xl bg-[#050B16] px-4 py-2.5 text-sm text-[#F8FAFC] placeholder-[#A9B6CA]/55 ring-1 ring-[#12366A] focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                  />
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#F8FAFC]">
                    {checkoutCopy.paymentMethodLabel}
                  </p>
                  <div className="mt-2 space-y-2.5">
                    {paymentMethods.map((method) => {
                      const Icon = method.icon;
                      const active = paymentMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => setPaymentMethod(method.id)}
                          className={`w-full flex items-start gap-3 rounded-xl p-3.5 text-start transition-all cursor-pointer ${
                            active
                              ? 'bg-[#12366A]/75 ring-2 ring-[#FFD000]'
                              : 'bg-[#050B16]/80 hover:bg-[#12366A]/35 ring-1 ring-[#12366A]'
                          }`}
                        >
                          <Icon
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              active ? 'text-[#FFD000]' : 'text-[#A9B6CA]'
                            }`}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold text-[#F8FAFC]">
                              {method.label}
                            </p>
                            <p className="mt-0.5 text-[11px] sm:text-xs text-[#A9B6CA] leading-snug">
                              {method.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Optional Promo Input */}
                <div>
                  <label
                    htmlFor="fenzo-checkout-promo"
                    className="block text-xs font-semibold text-[#F8FAFC]"
                  >
                    {checkoutCopy.promoLabel}
                  </label>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      id="fenzo-checkout-promo"
                      type="text"
                      value={promoCode}
                      onChange={(e) => {
                        setPromoCode(e.target.value);
                        setPromoChecked(false);
                      }}
                      placeholder={checkoutCopy.promoPlaceholder}
                      className="flex-1 min-h-[42px] rounded-xl bg-[#050B16] px-3.5 py-2 text-xs sm:text-sm text-[#F8FAFC] placeholder-[#A9B6CA]/55 ring-1 ring-[#12366A] focus:outline-none focus:ring-2 focus:ring-[#FFD000]"
                    />
                    <button
                      type="button"
                      onClick={() => setPromoChecked(Boolean(promoCode.trim()))}
                      className="min-h-[42px] px-4 rounded-xl bg-[#12366A] hover:bg-[#FFD000] text-xs font-semibold text-[#F8FAFC] hover:text-[#081A38] ring-1 ring-[#FFD000]/30 transition-colors cursor-pointer"
                    >
                      {checkoutCopy.promoApply}
                    </button>
                  </div>
                  {promoChecked && (
                    <p className="mt-1.5 text-[11px] text-[#FFEB38]">{checkoutCopy.promoNotice}</p>
                  )}
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#A9B6CA] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[#12366A] accent-[#FFD000]"
                  />
                  <span className="leading-relaxed">{checkoutCopy.termsAgree}</span>
                </label>

                {/* Error Feedback */}
                {status === 'error' && statusMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl bg-[#050B16] p-3.5 text-xs text-[#FFEB38] ring-1 ring-[#FFD000]/60"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD000]" aria-hidden="true" />
                    <span>{statusMessage}</span>
                  </div>
                )}

                {/* Honest Provider Configuration Status */}
                {status === 'provider_required' && statusMessage && (
                  <div
                    role="status"
                    className="rounded-2xl bg-[#050B16] p-4 ring-1 ring-[#FFD000]/50 space-y-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD000]" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-bold text-[#FFD000]">
                          {checkoutCopy.providerBannerTitle}
                        </p>
                        <p className="mt-1 text-xs text-[#A9B6CA] leading-relaxed">
                          {statusMessage}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyPreview}
                      className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#12366A] hover:bg-[#FFD000] text-xs font-bold text-[#F8FAFC] hover:text-[#081A38] ring-1 ring-[#FFD000]/45 transition-colors cursor-pointer"
                    >
                      {checkoutCopy.previewActivateCta}
                    </button>
                  </div>
                )}
              </div>

              {/* Right Column: Payment Summary & Submit Actions */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-5">
                <PaymentSummary plan={plan} language={language} promoCode={promoCode} />

                <div className="space-y-2.5">
                  <button
                    type="submit"
                    disabled={status === 'processing'}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-gradient-to-r from-[#FFD000] via-[#FFEB38] to-[#FFD000] hover:brightness-105 disabled:opacity-65 text-sm font-bold text-[#081A38] shadow-[0_12px_30px_-8px_rgba(255,208,0,0.5)] transition-all cursor-pointer"
                  >
                    {status === 'processing' && (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    )}
                    <span>
                      {status === 'processing' ? checkoutCopy.processingCta : checkoutCopy.submitCta}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-[#050B16] hover:bg-[#12366A]/65 text-xs sm:text-sm font-medium text-[#A9B6CA] hover:text-[#F8FAFC] ring-1 ring-[#12366A] transition-colors cursor-pointer"
                  >
                    {checkoutCopy.cancelCta}
                  </button>
                </div>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
