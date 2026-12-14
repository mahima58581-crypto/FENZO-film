import { useCallback, useEffect, useMemo, useState } from 'react';
import { Language } from '../../../types/streaming';
import { castPersistenceService } from '../services/castPersistenceService';
import { castService } from '../services/castService';
import { CAST_EXPLORER_COPY } from '../utils/castCopy';

interface UseCastExplorerOptions {
  userId: string;
  watchlist: string[];
  watchHistoryIds: string[];
  language: Language;
  onShowToast?: (message: string) => void;
}

export function useCastExplorer({
  userId,
  watchlist,
  watchHistoryIds,
  language,
  onShowToast,
}: UseCastExplorerOptions) {
  const [favoritePersonIds, setFavoritePersonIds] = useState<string[]>(() =>
    castPersistenceService.getFavoritePersonIds()
  );
  const [followedPersonIds, setFollowedPersonIds] = useState<string[]>(() =>
    castPersistenceService.getFollowedPersonIds(userId)
  );

  useEffect(() => {
    setFollowedPersonIds(castPersistenceService.getFollowedPersonIds(userId));
  }, [userId]);

  const toggleFavoritePerson = useCallback(
    (personId: string) => {
      const result = castPersistenceService.toggleFavoritePerson(personId);
      setFavoritePersonIds(result.ids);
      const copy = CAST_EXPLORER_COPY[language].profile;
      onShowToast?.(result.isFavorite ? copy.favoriteAddedToast : copy.favoriteRemovedToast);
    },
    [language, onShowToast]
  );

  const toggleFollowPerson = useCallback(
    (personId: string) => {
      const result = castPersistenceService.toggleFollowPerson(userId, personId);
      setFollowedPersonIds(result.ids);
      const copy = CAST_EXPLORER_COPY[language].profile;
      onShowToast?.(result.isFollowing ? copy.followedToast : copy.unfollowedToast);
    },
    [userId, language, onShowToast]
  );

  const sections = useMemo(
    () =>
      castService.getExploreSections({
        watchlist,
        watchHistoryIds,
        favoritePersonIds,
      }),
    [watchlist, watchHistoryIds, favoritePersonIds]
  );

  return {
    favoritePersonIds,
    followedPersonIds,
    sections,
    toggleFavoritePerson,
    toggleFollowPerson,
  };
}
