import { useCallback, useEffect, useMemo, useState } from 'react';
import { MediaItem } from '../../../types/streaming';
import { EpisodeNotification, SeriesFollowState } from '../models/notificationModel';
import { notificationService } from '../services/notificationService';

export function useNotifications(catalog: MediaItem[], notificationsMasterEnabled = true) {
  const [followedMap, setFollowedMap] = useState<Record<string, SeriesFollowState>>(() =>
    notificationService.getFollowedSeriesMap()
  );
  const [notifications, setNotifications] = useState<EpisodeNotification[]>(() =>
    notificationService.getNotifications()
  );

  // Sync against real catalog snapshots whenever catalog updates
  useEffect(() => {
    if (!notificationsMasterEnabled) return;
    const { allNotifications } = notificationService.syncCatalogEpisodeChanges(catalog);
    setNotifications(allNotifications);
    setFollowedMap(notificationService.getFollowedSeriesMap());
  }, [catalog, notificationsMasterEnabled]);

  const followSeries = useCallback((media: MediaItem) => {
    notificationService.followSeries(media);
    setFollowedMap(notificationService.getFollowedSeriesMap());
  }, []);

  const unfollowSeries = useCallback((mediaId: string) => {
    notificationService.unfollowSeries(mediaId);
    setFollowedMap(notificationService.getFollowedSeriesMap());
  }, []);

  const toggleSeriesAlerts = useCallback((media: MediaItem) => {
    notificationService.toggleSeriesNotifications(media);
    setFollowedMap(notificationService.getFollowedSeriesMap());
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications(notificationService.markAsRead(id));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(notificationService.markAllAsRead());
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(notificationService.removeNotification(id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications(notificationService.clearAllNotifications());
  }, []);

  const refreshNotifications = useCallback(() => {
    setNotifications(notificationService.getNotifications());
    setFollowedMap(notificationService.getFollowedSeriesMap());
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const followedSeriesCount = useMemo(
    () => Object.keys(followedMap).length,
    [followedMap]
  );

  return {
    followedMap,
    followedSeriesCount,
    notifications,
    unreadCount,
    followSeries,
    unfollowSeries,
    toggleSeriesAlerts,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAll,
    refreshNotifications,
  };
}
