import { useQuery } from '@tanstack/react-query';
import { getTopTouristSpots } from '@/services/touristSpots';
import type { TopQuery } from '@/services/catalog/types';

const touristSpotKeys = {
  all: ['tourist-spots'] as const,
  top: (query: TopQuery) => [...touristSpotKeys.all, 'top', query] as const,
};

function useTopTouristSpots(query: TopQuery = {}) {
  return useQuery({
    queryKey: touristSpotKeys.top(query),
    queryFn: ({ signal }) => getTopTouristSpots(query, signal),
  });
}

export { touristSpotKeys, useTopTouristSpots };
