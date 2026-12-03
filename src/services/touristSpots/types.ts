import type { ModeratedResponse } from '@/services/catalog/types';

type SpotCategory =
  'NATURE' | 'BEACH' | 'PARK' | 'MUSEUM' | 'MONUMENT' | 'HISTORICAL' | 'ENTERTAINMENT' | 'OTHER';

/** GET /tourist-spots, /tourist-spots/top, /tourist-spots/:id */
interface TouristSpot extends ModeratedResponse {
  id: string;
  name: string;
  description: string | null;
  category: SpotCategory;
  address: string | null;
  city: string;
  state: string | null;
  country: string;
  countryCode: string | null;
  latitude: number | null;
  longitude: number | null;
  photoUrl: string | null;
  averageRating: number | null;
  reviewCount: number;
  destinationId: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Query de GET /tourist-spots/top. `limit` vai de 1 a 20 (padrão 10). */
interface TopTouristSpotsQuery {
  limit?: number;
}

export type { SpotCategory, TopTouristSpotsQuery, TouristSpot };
