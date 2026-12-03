import { useQueries, useQuery } from '@tanstack/react-query';
import { getDestination, getTopDestinations, searchDestinations } from '@/services/destinations';
import type { TopQuery } from '@/services/catalog/types';
import type { Destination } from '@/services/destinations/types';

/** Mínimo de letras para buscar, e quantos resultados a busca mostra. */
const DESTINATION_SEARCH_MIN = 2;
const DESTINATION_SEARCH_LIMIT = 8;

const destinationKeys = {
  all: ['destinations'] as const,
  top: (query: TopQuery) => [...destinationKeys.all, 'top', query] as const,
  detail: (id: string) => [...destinationKeys.all, 'detail', id] as const,
  search: (term: string) => [...destinationKeys.all, 'search', term] as const,
};

function useTopDestinations(query: TopQuery = {}) {
  return useQuery({
    queryKey: destinationKeys.top(query),
    queryFn: ({ signal }) => getTopDestinations(query, signal),
  });
}

/**
 * Vários destinos pelo id (ex.: as paradas do roteiro, que só trazem o `destinationId`). Cada um
 * fica no cache sozinho, e o retorno junta tudo num mapa por id.
 */
function useDestinations(ids: string[]) {
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: destinationKeys.detail(id),
      queryFn: ({ signal }: { signal: AbortSignal }) => getDestination(id, signal),
    })),
    combine: (results) => ({
      byId: new Map<string, Destination>(
        results.flatMap((result) => (result.data ? [[result.data.id, result.data] as const] : []))
      ),
      isPending: results.some((result) => result.isPending),
      isFetching: results.some((result) => result.isFetching),
      error: results.find((result) => result.error)?.error ?? null,
      refetch: () => Promise.all(results.map((result) => result.refetch())),
    }),
  });
}

/** Busca de destinos pelo nome. Só busca a partir de `DESTINATION_SEARCH_MIN` letras. */
function useDestinationSearch(term: string) {
  const q = term.trim();

  return useQuery({
    queryKey: destinationKeys.search(q),
    queryFn: ({ signal }) => searchDestinations({ q, limit: DESTINATION_SEARCH_LIMIT }, signal),
    enabled: q.length >= DESTINATION_SEARCH_MIN,
    select: (page) => page.data,
  });
}

export {
  DESTINATION_SEARCH_MIN,
  destinationKeys,
  useDestinations,
  useDestinationSearch,
  useTopDestinations,
};
