import { useMemo } from 'react';
import { MediaItem } from '../../../types/streaming';
import { RatingSystemId } from '../models/contentRatingModel';
import { contentRatingService } from '../services/contentRatingService';

export function useContentRating(
  media: Pick<MediaItem, 'id' | 'rating'> | null | undefined,
  systemId: RatingSystemId
) {
  return useMemo(() => {
    if (!media) {
      return { ageRating: null, warnings: [], hasAnyInfo: false };
    }
    return contentRatingService.getMediaContentInfo(media, systemId);
  }, [media, systemId]);
}
