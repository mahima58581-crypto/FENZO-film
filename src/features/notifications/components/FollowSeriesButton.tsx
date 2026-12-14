import React from 'react';
import { Bell, BellOff, BellRing, Check, Plus } from 'lucide-react';
import { Language, MediaItem } from '../../../types/streaming';
import { MagneticButton } from '../../../components/ui/MagneticButton';
import { SeriesFollowState } from '../models/notificationModel';

interface FollowSeriesButtonProps {
  media: MediaItem;
  language: Language;
  followState?: SeriesFollowState;
  onFollow: (media: MediaItem) => void;
  onUnfollow: (mediaId: string) => void;
  onToggleAlerts: (media: MediaItem) => void;
}

const COPY: Record<
  Language,
  {
    follow: string;
    following: string;
    alertsOn: string;
    alertsOff: string;
    unfollowHint: string;
  }
> = {
  en: {
    follow: 'Follow Series',
    following: 'Following',
    alertsOn: 'Episode Alerts On',
    alertsOff: 'Episode Alerts Muted',
    unfollowHint: 'Unfollow series',
  },
  ar: {
    follow: 'متابعة المسلسل',
    following: 'متابَع',
    alertsOn: 'تنبيهات الحلقات مفعّلة',
    alertsOff: 'تنبيهات الحلقات مكتومة',
    unfollowHint: 'إلغاء متابعة المسلسل',
  },
  fa: {
    follow: 'دنبال کردن سریال',
    following: 'دنبال‌شده',
    alertsOn: 'اعلان قسمت‌های جدید روشن',
    alertsOff: 'اعلان قسمت‌ها بی‌صدا',
    unfollowHint: 'لغو دنبال کردن سریال',
  },
};

export const FollowSeriesButton: React.FC<FollowSeriesButtonProps> = ({
  media,
  language,
  followState,
  onFollow,
  onUnfollow,
  onToggleAlerts,
}) => {
  if (media.type !== 'series') return null;

  const copy = COPY[language];
  const isFollowed = Boolean(followState);
  const alertsEnabled = Boolean(followState?.notificationsEnabled);

  return (
    <div className="inline-flex items-center gap-1.5">
      <MagneticButton
        variant="custom"
        magneticStrength={isFollowed ? 'strong' : 'medium'}
        onClick={() => (isFollowed ? onUnfollow(media.id) : onFollow(media))}
        aria-pressed={isFollowed}
        title={isFollowed ? copy.unfollowHint : copy.follow}
        className={`fenzo-btn ${
          isFollowed ? 'fenzo-btn-primary' : 'fenzo-btn-secondary fenzo-btn-on-dark'
        } min-h-[48px] px-4 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 rounded-[14px]`}
      >
        {isFollowed ? (
          <Check className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Plus className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{isFollowed ? copy.following : copy.follow}</span>
      </MagneticButton>

      {isFollowed && (
        <MagneticButton
          variant="custom"
          magneticStrength="subtle"
          onClick={() => onToggleAlerts(media)}
          aria-pressed={alertsEnabled}
          aria-label={alertsEnabled ? copy.alertsOn : copy.alertsOff}
          title={alertsEnabled ? copy.alertsOn : copy.alertsOff}
          className={`fenzo-btn fenzo-btn-icon fenzo-btn-on-dark ${
            alertsEnabled ? 'is-active' : ''
          } h-12 w-12`}
        >
          {alertsEnabled ? (
            <BellRing className="h-4 w-4" aria-hidden="true" />
          ) : (
            <BellOff className="h-4 w-4" aria-hidden="true" />
          )}
        </MagneticButton>
      )}
    </div>
  );
};
