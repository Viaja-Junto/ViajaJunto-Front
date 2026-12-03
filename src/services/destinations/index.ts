import { api } from '@/services/api';
import type { Destination, TopDestinationsQuery } from '@/services/destinations/types';

const getTopDestinations = (query: TopDestinationsQuery = {}) =>
  api.get<Destination[]>('/destinations/top', { params: { limit: query.limit } });

export { getTopDestinations };
