import { z } from 'zod';
import { api } from '@/services/api';
import { destinationPageSchema } from '@/services/destinations/schemas';
import { favoriteIdsSchema } from '@/services/favorites/schemas';
import type { FavoriteKind } from '@/services/favorites/types';
import { touristSpotPageSchema } from '@/services/touristSpots/schemas';

/** O máximo por página da API. */
const FAVORITES_LIMIT = 100;

function getFavoriteIds(signal?: AbortSignal) {
  return api.get('/favorites/ids', { schema: favoriteIdsSchema, signal });
}

function listFavoriteDestinations(signal?: AbortSignal) {
  return api.get('/favorites/destinations', {
    schema: destinationPageSchema,
    params: { limit: FAVORITES_LIMIT },
    signal,
  });
}

function listFavoriteSpots(signal?: AbortSignal) {
  return api.get('/favorites/tourist-spots', {
    schema: touristSpotPageSchema,
    params: { limit: FAVORITES_LIMIT },
    signal,
  });
}

function saveFavorite(kind: FavoriteKind, id: string) {
  return api.put(`/favorites/${kind}/${encodeURIComponent(id)}`, { schema: z.undefined() });
}

function removeFavorite(kind: FavoriteKind, id: string) {
  return api.delete(`/favorites/${kind}/${encodeURIComponent(id)}`, { schema: z.undefined() });
}

export {
  getFavoriteIds,
  listFavoriteDestinations,
  listFavoriteSpots,
  removeFavorite,
  saveFavorite,
};
