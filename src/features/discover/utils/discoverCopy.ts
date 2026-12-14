import { Language } from '../../../types/streaming';

export interface DiscoverCopySet {
  editorialPosterNote: string;
  videoPreviewLabel: string;
  noVideoAudioNote: string;
  soundOnLabel: string;
  soundOffLabel: string;
  openingPlayer: string;
  shareModalTitle: string;
  shareModalSubtitle: string;
  copyLink: string;
  copiedLink: string;
  nativeShare: string;
  closeLabel: string;
  dragHint: string;
  keyboardHint: string;
  ratingLabel: string;
  viewDetailsHint: string;
}

export const DISCOVER_COPY: Record<Language, DiscoverCopySet> = {
  fa: {
    editorialPosterNote: 'پیش‌نمایش تصویر رسمی',
    videoPreviewLabel: 'پیش‌نمایش ویدیویی',
    noVideoAudioNote: 'برای این اثر پیش‌نمایش تصویری نمایش داده می‌شود',
    soundOnLabel: 'صدا روشن',
    soundOffLabel: 'بی‌صدا',
    openingPlayer: 'در حال آماده‌سازی پخش…',
    shareModalTitle: 'اشتراک‌گذاری اثر',
    shareModalSubtitle: 'لینک مستقیم این عنوان در FENZO را کپی یا ارسال کنید.',
    copyLink: 'کپی لینک',
    copiedLink: 'کپی شد',
    nativeShare: 'اشتراک‌گذاری سیستم',
    closeLabel: 'بستن',
    dragHint: 'اسکرول، کشیدن یا کلیدهای ↑ ↓',
    keyboardHint: 'M برای صدا · Space برای پخش/توقف',
    ratingLabel: 'امتیاز',
    viewDetailsHint: 'مشاهده جزئیات کامل',
  },
  ar: {
    editorialPosterNote: 'معاينة ملصق رسمي',
    videoPreviewLabel: 'معاينة فيديو',
    noVideoAudioNote: 'يعرض هذا العنوان معاينة بصرية بدون مسار صوتي',
    soundOnLabel: 'الصوت مفعل',
    soundOffLabel: 'صامت',
    openingPlayer: 'جاري فتح المشغّل…',
    shareModalTitle: 'مشاركة العنوان',
    shareModalSubtitle: 'انسخ الرابط المباشر لهذا العمل في FENZO أو شاركه مباشرة.',
    copyLink: 'نسخ الرابط',
    copiedLink: 'تم النسخ',
    nativeShare: 'مشاركة عبر الجهاز',
    closeLabel: 'إغلاق',
    dragHint: 'مرّر، اسحب أو استخدم ↑ ↓',
    keyboardHint: 'M للصوت · Space للتشغيل/الإيقاف',
    ratingLabel: 'التقييم',
    viewDetailsHint: 'عرض التفاصيل الكاملة',
  },
  en: {
    editorialPosterNote: 'Official Poster Preview',
    videoPreviewLabel: 'Video Preview',
    noVideoAudioNote: 'Poster showcase — audio applies to video previews',
    soundOnLabel: 'Sound On',
    soundOffLabel: 'Muted',
    openingPlayer: 'Opening theater…',
    shareModalTitle: 'Share Title',
    shareModalSubtitle: 'Copy the direct FENZO link or share via your device.',
    copyLink: 'Copy Link',
    copiedLink: 'Copied',
    nativeShare: 'Share via Device',
    closeLabel: 'Close',
    dragHint: 'Scroll, swipe, or use ↑ ↓ keys',
    keyboardHint: 'M to mute · Space to play/pause',
    ratingLabel: 'Rating',
    viewDetailsHint: 'View full details',
  },
};
