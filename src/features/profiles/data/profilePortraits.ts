import profilePremiumNoir from '../../../assets/images/profile_premium_noir_1797778606349.jpg';
import profilePremiumScifi from '../../../assets/images/profile_premium_scifi_1797778604517.jpg';
import profilePremiumCinema from '../../../assets/images/profile_premium_cinema_1797778605503.jpg';
import profileStandardWanderer from '../../../assets/images/profile_standard_wanderer_1797778604798.jpg';
import profileStandardCreator from '../../../assets/images/profile_standard_creator_1797778607965.jpg';
import profileStandardKids from '../../../assets/images/profile_standard_kids_1797778607845.jpg';
import { ProfilePortraitAsset } from '../models/profileModel';

/**
 * Curated FENZO original cinematic portrait collection.
 * All portraits are original fictional artwork — no external CDN dependencies.
 */
export const PROFILE_PORTRAIT_GALLERY: ProfilePortraitAsset[] = [
  {
    id: 'premium-cinema',
    url: profilePremiumCinema,
    tier: 'premium',
    recommendedType: 'adult',
    label: {
      en: 'Evening Screening',
      ar: 'عرض مسائي',
      fa: 'اکران شبانه',
    },
    editionNote: {
      en: 'Signature Series',
      ar: 'السلسلة المميزة',
      fa: 'نسخه اختصاصی',
    },
  },
  {
    id: 'premium-noir',
    url: profilePremiumNoir,
    tier: 'premium',
    recommendedType: 'adult',
    label: {
      en: 'Rain & Shadow',
      ar: 'مطر وظلال',
      fa: 'باران و سایه',
    },
    editionNote: {
      en: 'Signature Series',
      ar: 'السلسلة المميزة',
      fa: 'نسخه اختصاصی',
    },
  },
  {
    id: 'premium-scifi',
    url: profilePremiumScifi,
    tier: 'premium',
    recommendedType: 'adult',
    label: {
      en: 'Deep Horizon',
      ar: 'الأفق البعيد',
      fa: 'افق عمیق',
    },
    editionNote: {
      en: 'Signature Series',
      ar: 'السلسلة المميزة',
      fa: 'نسخه اختصاصی',
    },
  },
  {
    id: 'standard-wanderer',
    url: profileStandardWanderer,
    tier: 'standard',
    recommendedType: 'adult',
    label: {
      en: 'Quiet Hour',
      ar: 'ساعة هادئة',
      fa: 'ساعت آرام',
    },
    editionNote: {
      en: 'Classic Portrait',
      ar: 'بورتريه كلاسيكي',
      fa: 'پرتره کلاسیک',
    },
  },
  {
    id: 'standard-creator',
    url: profileStandardCreator,
    tier: 'standard',
    recommendedType: 'teen',
    label: {
      en: 'Sound Room',
      ar: 'غرفة الصوت',
      fa: 'استودیو صدا',
    },
    editionNote: {
      en: 'Classic Portrait',
      ar: 'بورتريه كلاسيكي',
      fa: 'پرتره کلاسیک',
    },
  },
  {
    id: 'standard-kids',
    url: profileStandardKids,
    tier: 'standard',
    recommendedType: 'kids',
    label: {
      en: 'Forest Explorer',
      ar: 'مستكشف الغابة',
      fa: 'ماجراجوی جنگل',
    },
    editionNote: {
      en: 'Family Collection',
      ar: 'مجموعة العائلة',
      fa: 'مجموعه خانواده',
    },
  },
];

export const PROFILE_AVATAR_URLS = PROFILE_PORTRAIT_GALLERY.map((item) => item.url);

export const PORTRAIT_BY_ID: Record<string, ProfilePortraitAsset> = Object.fromEntries(
  PROFILE_PORTRAIT_GALLERY.map((item) => [item.id, item])
);
