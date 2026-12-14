import { MembershipTier } from '../models/membershipModel';

export interface TierThemeStyle {
  tier: MembershipTier;
  displayName: {
    en: string;
    ar: string;
    fa: string;
  };
  badgeName: {
    en: string;
    ar: string;
    fa: string;
  };
  personality: {
    en: string;
    ar: string;
    fa: string;
  };
  accentColor: string;
  accentSecondary: string;
  glowColor: string;
  cardBackground: string;
  cardBorder: string;
  cardGradient: string;
  chipColor: string;
  textGlow: string;
  progressBarGradient: string;
  buttonClass: string;
  secondaryButtonClass: string;
  bannerBorder: string;
  bannerBg: string;
}

export const MEMBERSHIP_TIER_STYLES: Record<MembershipTier, TierThemeStyle> = {
  standard: {
    tier: 'standard',
    displayName: {
      en: 'FENZO STANDARD',
      ar: 'فينزو ستاندرد',
      fa: 'فنـزو استـاندارد',
    },
    badgeName: {
      en: 'TITANIUM STEEL',
      ar: 'تيتانيوم ستيل',
      fa: 'تیتانیوم استیل',
    },
    personality: {
      en: 'Clean · Balanced · Monochrome · Refined',
      ar: 'أنيق · عصري · متوازن · نقي',
      fa: 'مدرن · متعادل · خاکستری · باوقار',
    },
    accentColor: '#C4C8D0',
    accentSecondary: '#9D9FA8',
    glowColor: 'rgba(196, 200, 208, 0.24)',
    cardBackground: 'linear-gradient(135deg, #101114 0%, #191A1F 65%, #101114 100%)',
    cardBorder: 'border-[#9D9FA8]/35',
    cardGradient: 'from-[#101114] via-[#191A1F] to-[#101114]',
    chipColor: '#3E414A',
    textGlow: 'drop-shadow-[0_0_12px_rgba(245,245,247,0.32)]',
    progressBarGradient: 'from-[#3E414A] via-[#9D9FA8] to-[#70E000]',
    buttonClass: 'fenzo-btn fenzo-btn-primary',
    secondaryButtonClass: 'fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark',
    bannerBorder: 'border-[#9D9FA8]/45',
    bannerBg: 'bg-[#191A1F]/85',
  },
  gold: {
    tier: 'gold',
    displayName: {
      en: 'FENZO GRAPHITE VIP',
      ar: 'فينزو جرافيت VIP',
      fa: 'فنـزو گرافیت VIP',
    },
    badgeName: {
      en: 'ELECTRIC LIME VIP',
      ar: 'إلكتريك لايم VIP',
      fa: 'لایم الکتریک VIP',
    },
    personality: {
      en: 'Luminous · Exclusive · Graphite · Iconic',
      ar: 'فاخر · استثنائي · مشع · متميز',
      fa: 'لوکس · انحصاری · درخشان · متمایز',
    },
    accentColor: '#70E000',
    accentSecondary: '#C4C8D0',
    glowColor: 'rgba(112, 224, 0, 0.26)',
    cardBackground: 'linear-gradient(135deg, #101114 0%, #191A1F 55%, #3E414A 100%)',
    cardBorder: 'border-[#70E000]/60',
    cardGradient: 'from-[#101114] via-[#191A1F] to-[#3E414A]',
    chipColor: '#70E000',
    textGlow: 'drop-shadow-[0_0_16px_rgba(112,224,0,0.45)]',
    progressBarGradient: 'from-[#9D9FA8] via-[#F5F5F7] to-[#70E000]',
    buttonClass: 'fenzo-btn fenzo-btn-primary',
    secondaryButtonClass: 'fenzo-btn fenzo-btn-secondary fenzo-btn-on-dark',
    bannerBorder: 'border-[#70E000]/50',
    bannerBg: 'bg-[#191A1F]/90',
  },
  black: {
    tier: 'black',
    displayName: {
      en: 'FENZO SIGNATURE',
      ar: 'فينزو سيجنتشر إيليت',
      fa: 'فنـزو سیگنچر الیت',
    },
    badgeName: {
      en: 'OBSIDIAN NOIR',
      ar: 'سيجنتشر أوبسيديان',
      fa: 'نسخه ویژه ابسیدین',
    },
    personality: {
      en: 'Elite · Minimal · Carbon · Sovereign',
      ar: 'نخبوي · راقٍ · فريد · حصري',
      fa: 'نخبه · مینیمال · کربن · بی‌نهایت',
    },
    accentColor: '#70E000',
    accentSecondary: '#F5F5F7',
    glowColor: 'rgba(245, 245, 247, 0.22)',
    cardBackground: 'linear-gradient(135deg, #111215 0%, #191A1F 58%, #3E414A 100%)',
    cardBorder: 'border-[#70E000]/55',
    cardGradient: 'from-[#111215] via-[#191A1F] to-[#3E414A]',
    chipColor: '#F5F5F7',
    textGlow: 'drop-shadow-[0_0_14px_rgba(245,245,247,0.4)]',
    progressBarGradient: 'from-[#9D9FA8] via-[#70E000] to-[#F5F5F7]',
    buttonClass: 'fenzo-btn fenzo-btn-primary',
    secondaryButtonClass: 'fenzo-btn fenzo-btn-outline fenzo-btn-on-dark',
    bannerBorder: 'border-[#9D9FA8]/50',
    bannerBg: 'bg-[#101114]/90',
  },
};

export function getTierStyle(tier: MembershipTier): TierThemeStyle {
  return MEMBERSHIP_TIER_STYLES[tier] || MEMBERSHIP_TIER_STYLES.gold;
}
