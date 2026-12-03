import { useQuery } from '@tanstack/react-query';
import { getTopDestinations } from '@/services/destinations';
import type { TopDestinationsQuery } from '@/services/destinations/types';

const destinationKeys = {
  all: ['destinations'] as const,
  top: (query: TopDestinationsQuery) => [...destinationKeys.all, 'top', query] as const,
};

function useTopDestinations(query: TopDestinationsQuery = {}) {
  return useQuery({
    queryKey: destinationKeys.top(query),
    queryFn: () => getTopDestinations(query),
  });
}

export { destinationKeys, useTopDestinations };
