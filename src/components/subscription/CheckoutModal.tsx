import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AppIcon, FenzoIconName } from '../icons';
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
import { MagneticButton } from '../ui/MagneticButton';
import { FenzoInlineServerError } from '../errors';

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
  const [checkoutHttpStatus, setCheckoutHttpStatus] = useState<number | null>(null);
  const [checkoutIsServerError, setCheckoutIsServerError] = useState(false);

  useEffect(() => {
    if (!plan) return;
    setCustomerEmail(account.email || '');
    setPromoCode('');
    setPromoChecked(false);
    setAcceptedTerms(true);
    setStatus('idle');
    setStatusMessage('');
    setCheckoutHttpStatus(null);
    setCheckoutIsServerError(false);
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

  const submitCheckoutRequest = async () => {
    setStatus('processing');
    setStatusMessage('');
    setCheckoutHttpStatus(null);
    setCheckoutIsServerError(false);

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
    setCheckoutHttpStatus(result.httpStatus ?? null);
    setCheckoutIsServerError(Boolean(result.isServerError));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitCheckoutRequest();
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
    icon: FenzoIconName;
  }[] = [
    {
      id: 'card_gateway',
      label: checkoutCopy.methods.card_gateway,
      desc: checkoutCopy.methods.card_gateway_desc,
      icon: 'sub.payment',
    },
    {
      id: 'digital_wallet',
      label: checkoutCopy.methods.digital_wallet,
      desc: checkoutCopy.methods.digital_wallet_desc,
      icon: 'sub.mobile',
    },
    {
      id: 'direct_billing',
      label: checkoutCopy.methods.direct_billing,
      desc: checkoutCopy.methods.direct_billing_desc,
      icon: 'sub.ticket',
    },
  ];

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="fenzo-checkout-heading"
        className="fenzo-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative my-auto w-full max-w-3xl rounded-3xl bg-gradient-to-b from-white dark:from-[#191A1F] to-[#F4F6F5] dark:to-[#101114] p-5 sm:p-8 ring-1 ring-[#9D9FA8]/35 shadow-[0_32px_90px_-18px_rgba(16,17,20,0.98)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#9D9FA8]/65 to-transparent"
          />
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#9D9FA8]/20">
            <div>
              <FenzoWordmark variant="mark" size="sm" />
              <h2
                id="fenzo-checkout-heading"
                className="mt-3 text-xl sm:text-2xl font-bold text-[#141815] dark:text-[#F5F5F7]"
              >
                {checkoutCopy.title}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#555E58] dark:text-[#9D9FA8]">{checkoutCopy.subtitle}</p>
            </div>

            <MagneticButton
              variant="custom"
              magneticStrength="subtle"
              onClick={onClose}
              aria-label={checkoutCopy.cancelCta}
              className="fenzo-btn fenzo-btn-icon fenzo-btn-on-dark h-10 w-10 shrink-0"
            >
              <AppIcon name="ui.close" size="xs" />
            </MagneticButton>
          </div>

          {status === 'confirmed' ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3E414A]/20 ring-1 ring-[#9D9FA8]/55 text-[#2D6200] dark:text-[#70E000]">
                <AppIcon name="sub.confirm" size={28} />
              </div>
              <h3 className="mt-5 text-xl sm:text-2xl font-bold text-[#141815] dark:text-[#F5F5F7]">
                {checkoutCopy.confirmedTitle}
              </h3>
              <p className="mt-2 mx-auto max-w-md text-sm text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
                {statusMessage || checkoutCopy.confirmedSubtitle}
              </p>
              <div className="mt-7 flex justify-center">
                <MagneticButton
                  variant="custom"
                  magneticStrength="strong"
                  onClick={onClose}
                  className="fenzo-btn fenzo-btn-primary min-h-[46px] px-7 py-2.5 text-sm"
                >
                  {checkoutCopy.doneCta}
                </MagneticButton>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Customer Email, Payment Method & Promo */}
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <label
                    htmlFor="fenzo-checkout-email"
                    className="block text-xs font-semibold text-[#141815] dark:text-[#F5F5F7]"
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
                    className="mt-2 w-full min-h-[44px] rounded-xl bg-[#F4F6F5] dark:bg-[#101114] px-4 py-2.5 text-sm text-[#141815] dark:text-[#F5F5F7] placeholder-[#707A73]/55 dark:placeholder-[#9D9FA8]/55 ring-1 ring-[#9D9FA8]/25 focus:outline-none focus:ring-2 focus:ring-[#9D9FA8]"
                  />
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#141815] dark:text-[#F5F5F7]">
                    {checkoutCopy.paymentMethodLabel}
                  </p>
                  <div className="mt-2 space-y-2.5">
                    {paymentMethods.map((method) => {
                      const active = paymentMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => setPaymentMethod(method.id)}
                          className={`w-full flex items-start gap-3 rounded-[10px] p-3.5 text-start transition-all cursor-pointer border ${
                            active
                              ? 'bg-white dark:bg-[#191A1F] border-[#70E000] shadow-[0_0_20px_-6px_rgba(112,224,0,0.28)]'
                              : 'bg-[#F4F6F5]/90 dark:bg-[#101114]/90 hover:bg-white dark:hover:bg-[#191A1F] border-[#9D9FA8]/25 hover:border-[#9D9FA8]/60'
                          }`}
                        >
                          <AppIcon
                            name={method.icon}
                            size="xs"
                            className={`mt-0.5 shrink-0 ${
                              active ? 'text-[#2D6200] dark:text-[#70E000]' : 'text-[#3D4540] dark:text-[#C4C8D0]'
                            }`}
                          />
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold text-[#141815] dark:text-[#F5F5F7]">
                              {method.label}
                            </p>
                            <p className="mt-0.5 text-[11px] sm:text-xs text-[#555E58] dark:text-[#9D9FA8] leading-snug">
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
                    className="block text-xs font-semibold text-[#141815] dark:text-[#F5F5F7]"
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
                      className="flex-1 min-h-[42px] rounded-xl bg-[#F4F6F5] dark:bg-[#101114] px-3.5 py-2 text-xs sm:text-sm text-[#141815] dark:text-[#F5F5F7] placeholder-[#707A73]/55 dark:placeholder-[#9D9FA8]/55 ring-1 ring-[#9D9FA8]/25 focus:outline-none focus:ring-2 focus:ring-[#9D9FA8]"
                    />
                    <MagneticButton
                      variant="custom"
                      magneticStrength="subtle"
                      onClick={() => setPromoChecked(Boolean(promoCode.trim()))}
                      className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark min-h-[42px] px-4 text-xs"
                    >
                      {checkoutCopy.promoApply}
                    </MagneticButton>
                  </div>
                  {promoChecked && (
                    <p className="mt-1.5 text-[11px] text-[#2D6200] dark:text-[#70E000]">{checkoutCopy.promoNotice}</p>
                  )}
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#555E58] dark:text-[#9D9FA8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[#9D9FA8]/35 accent-[#70E000]"
                  />
                  <span className="leading-relaxed">{checkoutCopy.termsAgree}</span>
                </label>

                {/* Error Feedback */}
                {status === 'error' && statusMessage && (
                  checkoutIsServerError ? (
                    <FenzoInlineServerError
                      language={language}
                      error={statusMessage}
                      statusCode={checkoutHttpStatus}
                      onRetry={submitCheckoutRequest}
                    />
                  ) : (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl bg-[#F4F6F5] dark:bg-[#101114] p-3.5 text-xs text-[#141815] dark:text-[#F5F5F7] ring-1 ring-[#9D9FA8]/65"
                    >
                      <AppIcon name="ui.error" size="xs" className="mt-0.5 shrink-0 text-[#2D6200] dark:text-[#70E000]" />
                      <span>{statusMessage}</span>
                    </div>
                  )
                )}

                {/* Honest Provider Configuration Status */}
                {status === 'provider_required' && statusMessage && (
                  <div
                    role="status"
                    className="rounded-2xl bg-[#F4F6F5] dark:bg-[#101114] p-4 ring-1 ring-[#9D9FA8]/55 space-y-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <AppIcon name="ui.info" size="xs" className="mt-0.5 shrink-0 text-[#2D6200] dark:text-[#70E000]" />
                      <div>
                        <p className="text-xs font-bold text-[#2D6200] dark:text-[#70E000]">
                          {checkoutCopy.providerBannerTitle}
                        </p>
                        <p className="mt-1 text-xs text-[#555E58] dark:text-[#9D9FA8] leading-relaxed">
                          {statusMessage}
                        </p>
                      </div>
                    </div>
                    <MagneticButton
                      variant="custom"
                      magneticStrength="medium"
                      onClick={handleApplyPreview}
                      className="fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark w-full min-h-[42px] px-4 py-2 text-xs"
                    >
                      {checkoutCopy.previewActivateCta}
                    </MagneticButton>
                  </div>
                )}
              </div>

              {/* Right Column: Payment Summary & Submit Actions */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-5">
                <PaymentSummary plan={plan} language={language} promoCode={promoCode} />

                <div className="space-y-2.5">
                  <MagneticButton
                    type="submit"
                    variant="subscribe"
                    size="lg"
                    loading={status === 'processing'}
                    disabled={status === 'processing'}
                    className="w-full"
                  >
                    {status === 'processing' ? checkoutCopy.processingCta : checkoutCopy.submitCta}
                  </MagneticButton>

                  <MagneticButton
                    variant="custom"
                    magneticStrength="medium"
                    onClick={onClose}
                    className="fenzo-btn fenzo-btn-outline fenzo-btn-on-dark w-full min-h-[44px] px-5 py-2.5 text-xs sm:text-sm"
                  >
                    {checkoutCopy.cancelCta}
                  </MagneticButton>
                </div>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
