import React from 'react';
import { AppIcon, FenzoIconName } from '../../../components/icons';
import { isRtlLanguage, Language } from '../../../types/streaming';
import { MembershipTier } from '../models/membershipModel';
import { MEMBERSHIP_COPY } from '../utils/membershipCopy';
import { MembershipSectionHeader, MembershipSectionReveal } from './shared/MembershipSectionReveal';

interface MembershipBenefitsProps {
  tier: MembershipTier;
  language: Language;
  onComparePlans?: () => void;
}

interface BenefitItemDef {
  id: string;
  category: string;
  icon: FenzoIconName;
  title: string;
  accentStyle: 'luminance' | 'acoustic' | 'grid' | 'cinematic';
  spec: Record<MembershipTier, { value: string; isIncluded: boolean }>;
}

const BENEFITS_EYEBROW: Record<Language, string> = {
  en: 'TIER PRIVILEGES',
  fa: 'امتیازات و امکانات رده',
  ar: 'مزايا الفئة الحالية',
};

export const MembershipBenefits: React.FC<MembershipBenefitsProps> = ({
  tier,
  language,
  onComparePlans,
}) => {
  const copy = MEMBERSHIP_COPY[language];
  const isRtl = isRtlLanguage(language);
  const directionalArrow: FenzoIconName = isRtl ? 'ui.back' : 'ui.forward';

  const benefits: BenefitItemDef[] = [
    {
      id: 'resolution',
      category: copy.benefitsList.videoQuality.title,
      icon: 'nav.series',
      title: copy.benefitsList.videoQuality.desc,
      accentStyle: 'luminance',
      spec: {
        standard: { value: '1080p Full HD', isIncluded: true },
        gold: { value: '4K Dolby Vision & HDR10+', isIncluded: true },
        black: { value: 'Ultra 4K Dolby Vision Studio Master', isIncluded: true },
      },
    },
    {
      id: 'concurrency',
      category: copy.benefitsList.concurrency.title,
      icon: 'party.participants',
      title: copy.benefitsList.concurrency.desc,
      accentStyle: 'grid',
      spec: {
        standard: { value: '2 Concurrent Screens', isIncluded: true },
        gold: { value: '4 Concurrent Screens', isIncluded: true },
        black: { value: '4 Concurrent Screens', isIncluded: true },
      },
    },
    {
      id: 'audio',
      category: copy.benefitsList.audio.title,
      icon: 'player.volumeHigh',
      title: copy.benefitsList.audio.desc,
      accentStyle: 'acoustic',
      spec: {
        standard: { value: '5.1 Surround Sound', isIncluded: true },
        gold: { value: 'Dolby Atmos Spatial Audio', isIncluded: true },
        black: { value: 'Dolby Atmos Lossless Spatial Theater', isIncluded: true },
      },
    },
    {
      id: 'devices',
      category: copy.benefitsList.devices.title,
      icon: 'sub.device',
      title: copy.benefitsList.devices.desc,
      accentStyle: 'cinematic',
      spec: {
        standard: { value: 'Smart TV, Mobile, Tablet & Web', isIncluded: true },
        gold: { value: 'All Ecosystem Devices + Apple TV / Android TV', isIncluded: true },
        black: { value: 'Universal Ecosystem + 8K Pass-through', isIncluded: true },
      },
    },
    {
      id: 'library',
      category: copy.benefitsList.library.title,
      icon: 'nav.movies',
      title: copy.benefitsList.library.desc,
      accentStyle: 'luminance',
      spec: {
        standard: { value: 'Full Catalog & Clips', isIncluded: true },
        gold: { value: 'Priority FENZO Originals & Festival Premieres', isIncluded: true },
        black: { value: 'VIP Director Cuts & Red-Carpet Screenings', isIncluded: true },
      },
    },
    {
      id: 'adFree',
      category: copy.benefitsList.adFree.title,
      icon: 'sub.shield',
      title: copy.benefitsList.adFree.desc,
      accentStyle: 'cinematic',
      spec: {
        standard: { value: '100% Ad-Free Cinema', isIncluded: true },
        gold: { value: '100% Ad-Free Cinema', isIncluded: true },
        black: { value: '100% Ad-Free Cinema', isIncluded: true },
      },
    },
    {
      id: 'offline',
      category: copy.benefitsList.offline.title,
      icon: 'nav.downloads',
      title: copy.benefitsList.offline.desc,
      accentStyle: 'grid',
      spec: {
        standard: { value: 'Not Available on Standard', isIncluded: false },
        gold: { value: 'Offline Downloads (Up to 15 titles)', isIncluded: true },
        black: { value: 'Unlimited Offline Downloads', isIncluded: true },
      },
    },
    {
      id: 'subtitles',
      category: copy.benefitsList.subtitles.title,
      icon: 'player.subtitles',
      title: copy.benefitsList.subtitles.desc,
      accentStyle: 'acoustic',
      spec: {
        standard: { value: 'Standard EN / AR / FA Tracks', isIncluded: true },
        gold: { value: 'Custom Fonts, Sizing, Colors & Audio Sync', isIncluded: true },
        black: { value: 'VIP Custom Studio Subtitle Profiles', isIncluded: true },
      },
    },
  ];

  return (
    <MembershipSectionReveal>
      <section aria-labelledby="membership-benefits-heading" className="space-y-6">
        <MembershipSectionHeader
          id="membership-benefits-heading"
          eyebrow={BENEFITS_EYEBROW[language]}
          title={copy.benefitsHeading}
          subtitle={copy.benefitsSubtitle}
          action={
            onComparePlans ? (
              <button
                type="button"
                onClick={onComparePlans}
                className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-[#181C1E] px-4 py-2 text-xs font-semibold text-[#141815] dark:text-[#F5F7F5] border border-[#111412]/[0.1] dark:border-white/[0.1] hover:border-[#70E000]/55 hover:text-[#2D6200] dark:hover:text-[#70E000] transition-colors cursor-pointer"
              >
                <span>{copy.compareAllPlansCta}</span>
                <AppIcon name={directionalArrow} size={14} className="shrink-0" />
              </button>
            ) : undefined
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {benefits.map((item, idx) => {
            const currentSpec = item.spec[tier];
            const isHeroFeature = idx === 0 || idx === 4;

            return (
              <div
                key={item.id}
                className={`group relative rounded-2xl p-5 border transition-all duration-300 flex flex-col justify-between gap-4 overflow-hidden ${
                  currentSpec.isIncluded
                    ? isHeroFeature
                      ? 'bg-gradient-to-br from-[#F8FAF8] dark:from-[#202527] via-white dark:via-[#181C1E] to-[#F4F6F5] dark:to-[#111416] border-[#70E000]/25 hover:border-[#70E000]/60 hover:-translate-y-0.5'
                      : 'fenzo-mc-surface hover:border-[#70E000]/45 hover:-translate-y-0.5'
                    : 'bg-[#F4F6F5]/75 dark:bg-[#111416]/75 border-[#111412]/[0.06] dark:border-white/[0.06] opacity-75'
                }`}
              >
                {/* Subtle Visual Variation Motif per Card Type */}
                {currentSpec.isIncluded && item.accentStyle === 'luminance' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 -end-12 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(112,224,0,0.14)_0%,transparent_70%)] opacity-60 group-hover:opacity-100 transition-opacity"
                  />
                )}
                {currentSpec.isIncluded && item.accentStyle === 'acoustic' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-4 end-4 flex items-end gap-0.5 h-3 opacity-35 group-hover:opacity-80 transition-opacity"
                  >
                    <span className="w-0.5 h-1.5 bg-[#70E000] rounded-full" />
                    <span className="w-0.5 h-3 bg-[#70E000] rounded-full" />
                    <span className="w-0.5 h-2 bg-[#70E000] rounded-full" />
                  </div>
                )}

                <div className="relative z-10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                        currentSpec.isIncluded
                          ? 'bg-[#F4F6F5] dark:bg-[#0B0D0E] border-[#70E000]/35 text-[#2D6200] dark:text-[#70E000] group-hover:border-[#70E000]'
                          : 'bg-[#F4F6F5] dark:bg-[#0B0D0E] border-[#111412]/[0.08] dark:border-white/[0.08] text-[#555E58] dark:text-[#92999A]'
                      }`}
                    >
                      <AppIcon name={item.icon} size="sm" />
                    </div>

                    {currentSpec.isIncluded ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2D6200] dark:text-[#70E000]">
                        <AppIcon name="ui.check" size={14} />
                        <span>{copy.includedInPlan}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#555E58] dark:text-[#92999A]">
                        <AppIcon name="ui.minus" size={14} />
                        <span>{copy.notIncluded}</span>
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-[#141815] dark:text-[#F5F7F5]">{item.category}</h4>
                    <p className="mt-1 text-xs text-[#555E58] dark:text-[#92999A] leading-relaxed line-clamp-2">
                      {item.title}
                    </p>
                  </div>
                </div>

                {/* Spec Footer */}
                <div
                  className={`relative z-10 pt-3 border-t border-[#111412]/[0.08] dark:border-white/[0.08] text-xs font-semibold ${
                    currentSpec.isIncluded ? 'text-[#141815] dark:text-[#F5F7F5]' : 'text-[#555E58] dark:text-[#92999A]'
                  }`}
                >
                  {currentSpec.value}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </MembershipSectionReveal>
  );
};
