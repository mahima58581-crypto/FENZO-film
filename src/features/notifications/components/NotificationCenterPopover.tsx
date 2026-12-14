import React, { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck, Trash2, Tv, X } from 'lucide-react';
import { Language, MediaItem, tText } from '../../../types/streaming';
import { EpisodeNotification, SeriesFollowState } from '../models/notificationModel';
import { formatRelativeNotificationTime } from '../services/notificationService';

interface NotificationCenterPopoverProps {
  language: Language;
  catalog: MediaItem[];
  notifications: EpisodeNotification[];
  unreadCount: number;
  followedMap: Record<string, SeriesFollowState>;
  onOpenSeries: (media: MediaItem) => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onRemoveNotification: (id: string) => void;
  onClearAll: () => void;
}

const COPY: Record<
  Language,
  {
    title: string;
    unread: string;
    markAllRead: string;
    clearAll: string;
    emptyTitle: string;
    emptyDesc: string;
    followedCount: string;
    prototypeNote: string;
    removeItem: string;
  }
> = {
  en: {
    title: 'Episode Notifications',
    unread: 'unread',
    markAllRead: 'Mark all read',
    clearAll: 'Clear all',
    emptyTitle: 'No new episode alerts',
    emptyDesc: 'Follow series from their detail page to watch for catalog episode updates.',
    followedCount: 'Followed series',
    prototypeNote: 'Local snapshot sync · Real-time push alerts require backend server integration.',
    removeItem: 'Dismiss notification',
  },
  ar: {
    title: 'إشعارات الحلقات الجديدة',
    unread: 'غير مقروء',
    markAllRead: 'تحديد الكل كمقروء',
    clearAll: 'مسح الكل',
    emptyTitle: 'لا توجد تنبيهات حلقات جديدة',
    emptyDesc: 'تابع المسلسلات من صفحة التفاصيل لرصد الحلقات المضافة في الدليل.',
    followedCount: 'مسلسلات متابَعة',
    prototypeNote: 'مزامنة محلية للدليل · الإشعارات الفورية تتطلب خادم NestJS.',
    removeItem: 'إزالة الإشعار',
  },
  fa: {
    title: 'اعلان‌های قسمت‌های جدید',
    unread: 'خوانده‌نشده',
    markAllRead: 'خواندن همه',
    clearAll: 'پاک کردن همه',
    emptyTitle: 'اعلان جدیدی وجود ندارد',
    emptyDesc: 'سریال‌ها را از صفحه جزئیات دنبال کنید تا تغییرات فهرست قسمت‌ها پایش شود.',
    followedCount: 'سریال‌های دنبال‌شده',
    prototypeNote: 'همگام‌سازی محلی کاتالوگ · اعلان فوری سرور در فاز بک‌اند فعال می‌شود.',
    removeItem: 'حذف اعلان',
  },
};

export const NotificationCenterPopover: React.FC<NotificationCenterPopoverProps> = ({
  language,
  catalog,
  notifications,
  unreadCount,
  followedMap,
  onOpenSeries,
  onMarkRead,
  onMarkAllRead,
  onRemoveNotification,
  onClearAll,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const copy = COPY[language];
  const followedTotal = Object.keys(followedMap).length;

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={copy.title}
        className={`fenzo-btn fenzo-btn-icon ${
          open || unreadCount > 0 ? 'fenzo-btn-icon-gold' : ''
        } ${open ? 'is-active' : ''} relative h-10 w-10 !overflow-visible`}
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            aria-label={`${unreadCount} ${copy.unread}`}
            className="absolute -top-1.5 -end-1.5 z-10 flex h-4 min-w-[16px] items-center justify-center rounded-[4px] bg-[#70E000] px-1 text-[10px] font-mono-tabular font-bold text-[#101114] border border-[#101114]"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={copy.title}
          className="absolute end-0 top-full mt-2 w-[calc(100vw-24px)] max-w-[380px] overflow-hidden rounded-2xl bg-[#F5F5F7] dark:bg-[#191A1F]/98 backdrop-blur-2xl ring-1 ring-[#9D9FA8]/30 shadow-[0_24px_54px_-12px_rgba(16,17,20,0.28)] dark:shadow-[0_24px_54px_-12px_rgba(16,17,20,0.98)] z-50"
        >
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[#9D9FA8]/22">
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-[#101114] dark:text-[#F5F5F7]">
                {copy.title}
              </h3>
              <p className="text-[11px] text-[#191A1F] dark:text-[#9D9FA8]">
                {copy.followedCount}: <span className="font-mono-tabular font-semibold">{followedTotal}</span>
                {unreadCount > 0 && (
                  <>
                    {' · '}
                    <span className="text-[#3E414A] dark:text-[#70E000] font-semibold">
                      {unreadCount} {copy.unread}
                    </span>
                  </>
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="fenzo-btn fenzo-btn-icon h-7 w-7"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {notifications.length > 0 && (
            <div className="flex items-center justify-between gap-2 px-4 py-2 bg-[#F5F5F7] dark:bg-[#101114]/80 border-b border-[#9D9FA8]/22 text-[11px]">
              <button
                type="button"
                onClick={onMarkAllRead}
                disabled={unreadCount === 0}
                className="fenzo-btn fenzo-btn-ghost min-h-[28px] px-2 text-[11px] font-semibold"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.markAllRead}</span>
              </button>
              <button
                type="button"
                onClick={onClearAll}
                className="fenzo-btn fenzo-btn-ghost min-h-[28px] px-2 text-[11px] font-medium"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.clearAll}</span>
              </button>
            </div>
          )}

          <div className="max-h-80 overflow-y-auto no-scrollbar divide-y divide-[#9D9FA8]/18">
            {notifications.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <Tv className="mx-auto h-7 w-7 text-[#9D9FA8]" aria-hidden="true" />
                <p className="mt-2.5 text-xs sm:text-sm font-semibold text-[#101114] dark:text-[#F5F5F7]">
                  {copy.emptyTitle}
                </p>
                <p className="mt-1 text-xs text-[#191A1F] dark:text-[#9D9FA8] leading-relaxed">
                  {copy.emptyDesc}
                </p>
              </div>
            ) : (
              notifications.map((notif) => {
                const media = catalog.find((m) => m.id === notif.mediaId);
                return (
                  <div
                    key={notif.id}
                    className={`flex items-start justify-between gap-2.5 px-4 py-3 transition-colors ${
                      notif.read
                        ? 'bg-transparent'
                        : 'bg-[#3E414A]/10 dark:bg-[#3E414A]/20'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onMarkRead(notif.id);
                        if (media) {
                          setOpen(false);
                          onOpenSeries(media);
                        }
                      }}
                      className="flex-1 min-w-0 text-start cursor-pointer"
                    >
                      <div className="flex items-center gap-2 text-[11px] text-[#191A1F] dark:text-[#9D9FA8]">
                        {!notif.read && (
                          <span className="h-2 w-2 rounded-full bg-[#70E000] shrink-0" />
                        )}
                        <span className="font-mono-tabular">
                          {notif.createdAt
                            ? formatRelativeNotificationTime(notif.createdAt, language)
                            : tText(notif.timeAgo, language)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-[#101114] dark:text-[#F5F5F7] truncate">
                        {tText(notif.title, language)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#191A1F] dark:text-[#9D9FA8] line-clamp-2">
                        {tText(notif.message, language)}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveNotification(notif.id)}
                      aria-label={copy.removeItem}
                      className="fenzo-btn fenzo-btn-icon mt-1 h-7 w-7 shrink-0"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          <div className="px-4 py-2.5 border-t border-[#9D9FA8]/22 bg-[#F5F5F7] dark:bg-[#101114]/85">
            <p className="text-[10px] text-[#9D9FA8] leading-snug">
              {copy.prototypeNote}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
