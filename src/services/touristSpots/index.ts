import { api } from '@/services/api';
import type { TopQuery } from '@/services/catalog/types';
import { touristSpotListSchema } from '@/services/touristSpots/schemas';

function getTopTouristSpots(query: TopQuery = {}, signal?: AbortSignal) {
  return api.get('/tourist-spots/top', {
    schema: touristSpotListSchema,
    params: { limit: query.limit },
    signal,
  });
}

export { getTopTouristSpots };
