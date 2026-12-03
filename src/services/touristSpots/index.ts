import { api } from '@/services/api';
import type { TopTouristSpotsQuery, TouristSpot } from '@/services/touristSpots/types';

const getTopTouristSpots = (query: TopTouristSpotsQuery = {}) =>
  api.get<TouristSpot[]>('/tourist-spots/top', { params: { limit: query.limit } });

export { getTopTouristSpots };
