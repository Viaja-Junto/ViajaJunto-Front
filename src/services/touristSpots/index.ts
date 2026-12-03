import { api } from '@/services/api';
import type { TopTouristSpotsQuery, TouristSpot } from '@/services/touristSpots/types';

function getTopTouristSpots(query: TopTouristSpotsQuery = {}) {
  return api.get<TouristSpot[]>('/tourist-spots/top', { params: { limit: query.limit } });
}

export { getTopTouristSpots };
