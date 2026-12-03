import { api } from '@/services/api';
import { tripPageSchema, tripSchema } from '@/services/trips/schemas';
import type { CreateTripBody, ListTripsQuery } from '@/services/trips/types';

/** Viagens de quem está logado (criadas e em que foi convidado), cada uma com o `role`. */
function listTrips(query: ListTripsQuery = {}, signal?: AbortSignal) {
  return api.get('/trips', { schema: tripPageSchema, params: query, signal });
}

function createTrip(body: CreateTripBody) {
  return api.post('/trips', { schema: tripSchema, body });
}

export { createTrip, listTrips };
