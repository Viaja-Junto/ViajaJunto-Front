import { api } from '@/services/api';
import type { TopQuery } from '@/services/catalog/types';
import { destinationListSchema } from '@/services/destinations/schemas';

function getTopDestinations(query: TopQuery = {}, signal?: AbortSignal) {
  return api.get('/destinations/top', {
    schema: destinationListSchema,
    params: { limit: query.limit },
    signal,
  });
}

export { getTopDestinations };
