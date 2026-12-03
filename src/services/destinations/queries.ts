import { useQuery } from '@tanstack/react-query';
import { getTopDestinations } from '@/services/destinations';
import type { TopQuery } from '@/services/catalog/types';

const destinationKeys = {
  all: ['destinations'] as const,
  top: (query: TopQuery) => [...destinationKeys.all, 'top', query] as const,
};

function useTopDestinations(query: TopQuery = {}) {
  return useQuery({
    queryKey: destinationKeys.top(query),
    queryFn: ({ signal }) => getTopDestinations(query, signal),
  });
}

export { destinationKeys, useTopDestinations };
