import type { ModeratedResponse } from '@/services/catalog/types';

type DestinationCategory = 'CITY' | 'BEACH' | 'NATURE' | 'CULTURAL';

/** GET /destinations, /destinations/top, /destinations/:id */
interface Destination extends ModeratedResponse {
  id: string;
  name: string;
  country: string;
  countryCode: string | null;
  category: DestinationCategory | null;
  description: string | null;
  latitude: number | null;
  longitude: number | null;
  photoUrl: string | null;
  averageRating: number | null;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

/** Query de GET /destinations/top. `limit` vai de 1 a 20 (padrão 10). */
interface TopDestinationsQuery {
  limit?: number;
}

export type { Destination, DestinationCategory, TopDestinationsQuery };
