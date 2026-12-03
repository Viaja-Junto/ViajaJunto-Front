import { api } from '@/services/api';
import type { TopQuery } from '@/services/catalog/types';
import {
  touristSpotListSchema,
  touristSpotPageSchema,
  touristSpotSchema,
} from '@/services/touristSpots/schemas';

/** O máximo por página da API. */
const SPOTS_LIMIT = 100;

function getTopTouristSpots(query: TopQuery = {}, signal?: AbortSignal) {
  return api.get('/tourist-spots/top', {
    schema: touristSpotListSchema,
    params: { limit: query.limit },
    signal,
  });
}

/** Um ponto turístico publicado. */
function getTouristSpot(id: string, signal?: AbortSignal) {
  return api.get(`/tourist-spots/${encodeURIComponent(id)}`, { schema: touristSpotSchema, signal });
}

/** Pontos publicados de um destino, por nome (para escolher a atividade de uma parada). */
function listDestinationSpots(destinationId: string, signal?: AbortSignal) {
  return api.get('/tourist-spots', {
    schema: touristSpotPageSchema,
    params: { destinationId, sort: 'name', limit: SPOTS_LIMIT },
    signal,
  });
}

export { getTopTouristSpots, getTouristSpot, listDestinationSpots };
