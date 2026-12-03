import { z } from 'zod';
import { api } from '@/services/api';
import {
  tripDestinationPageSchema,
  tripDestinationSchema,
} from '@/services/tripDestinations/schemas';
import type {
  CreateTripDestinationBody,
  ListTripDestinationsQuery,
} from '@/services/tripDestinations/types';

/** Paradas de uma viagem, na ordem do roteiro (as sem ordem vêm por último). */
function listTripDestinations(query: ListTripDestinationsQuery, signal?: AbortSignal) {
  return api.get('/trip-destinations', {
    schema: tripDestinationPageSchema,
    params: query,
    signal,
  });
}

function createTripDestination(body: CreateTripDestinationBody) {
  return api.post('/trip-destinations', { schema: tripDestinationSchema, body });
}

/** Remove a parada e as atividades dela. */
function deleteTripDestination(id: string) {
  return api.delete(`/trip-destinations/${encodeURIComponent(id)}`, { schema: z.undefined() });
}

export { createTripDestination, deleteTripDestination, listTripDestinations };
