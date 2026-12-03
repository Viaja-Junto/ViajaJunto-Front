import { api } from '@/services/api';
import type { Destination, TopDestinationsQuery } from '@/services/destinations/types';

function getTopDestinations(query: TopDestinationsQuery = {}) {
  return api.get<Destination[]>('/destinations/top', { params: { limit: query.limit } });
}

export { getTopDestinations };
