import { useQueries, useQuery } from '@tanstack/react-query';
import {
  getTopTouristSpots,
  getTouristSpot,
  getTouristSpotDetails,
  listDestinationSpots,
} from '@/services/touristSpots';
import type { TouristSpot } from '@/services/touristSpots/types';
import type { TopQuery } from '@/services/catalog/types';

const touristSpotKeys = {
  all: ['tourist-spots'] as const,
  top: (query: TopQuery) => [...touristSpotKeys.all, 'top', query] as const,
  detail: (id: string) => [...touristSpotKeys.all, 'detail', id] as const,
  details: (id: string) => [...touristSpotKeys.all, 'details', id] as const,
  destination: (destinationId: string) =>
    [...touristSpotKeys.all, 'destination', destinationId] as const,
};

function useTopTouristSpots(query: TopQuery = {}) {
  return useQuery({
    queryKey: touristSpotKeys.top(query),
    queryFn: ({ signal }) => getTopTouristSpots(query, signal),
  });
}

/** Vários pontos pelo id (as atividades só trazem o `touristSpotId`), num mapa por id. */
function useTouristSpots(ids: string[]) {
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: touristSpotKeys.detail(id),
      queryFn: ({ signal }: { signal: AbortSignal }) => getTouristSpot(id, signal),
    })),
    combine: (results) => ({
      byId: new Map<string, TouristSpot>(
        results.flatMap((result) => (result.data ? [[result.data.id, result.data] as const] : []))
      ),
      isPending: results.some((result) => result.isPending),
      error: results.find((result) => result.error)?.error ?? null,
    }),
  });
}

/** Página do ponto turístico. 404 se não existe ou não foi publicado. */
function useTouristSpotDetails(id: string) {
  return useQuery({
    queryKey: touristSpotKeys.details(id),
    queryFn: ({ signal }) => getTouristSpotDetails(id, signal),
  });
}

/** Pontos de um destino. Só busca quando `enabled` (o diálogo de atividade aberto). */
function useDestinationSpots(destinationId: string, enabled: boolean) {
  return useQuery({
    queryKey: touristSpotKeys.destination(destinationId),
    queryFn: ({ signal }) => listDestinationSpots(destinationId, signal),
    select: (page) => page.data,
    enabled,
  });
}

export {
  touristSpotKeys,
  useDestinationSpots,
  useTopTouristSpots,
  useTouristSpotDetails,
  useTouristSpots,
};
