import { useQuery } from '@tanstack/react-query';
import { getTopTouristSpots } from '@/services/touristSpots';
import type { TopTouristSpotsQuery } from '@/services/touristSpots/types';

const touristSpotKeys = {
  all: ['tourist-spots'] as const,
  top: (query: TopTouristSpotsQuery) => [...touristSpotKeys.all, 'top', query] as const,
};

function useTopTouristSpots(query: TopTouristSpotsQuery = {}) {
  return useQuery({
    queryKey: touristSpotKeys.top(query),
    queryFn: () => getTopTouristSpots(query),
  });
}

export { touristSpotKeys, useTopTouristSpots };
