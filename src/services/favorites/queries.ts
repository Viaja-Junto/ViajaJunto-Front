import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getFavoriteIds,
  listFavoriteDestinations,
  listFavoriteSpots,
  removeFavorite,
  saveFavorite,
} from '@/services/favorites';
import type { FavoriteKind } from '@/services/favorites/types';
import { useIsAuthenticated } from '@/stores/useSessionStore';

const favoriteKeys = {
  all: ['favorites'] as const,
  ids: () => [...favoriteKeys.all, 'ids'] as const,
  destinations: () => [...favoriteKeys.all, 'destinations'] as const,
  spots: () => [...favoriteKeys.all, 'tourist-spots'] as const,
};

/** Ids salvos (só para quem entrou). Uma chamada marca o coração em todas as listas. */
function useFavoriteIds() {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: favoriteKeys.ids(),
    queryFn: ({ signal }) => getFavoriteIds(signal),
    enabled: isAuthenticated,
  });
}

function useFavoriteDestinations() {
  return useQuery({
    queryKey: favoriteKeys.destinations(),
    queryFn: ({ signal }) => listFavoriteDestinations(signal),
    select: (page) => page.data,
  });
}

function useFavoriteSpots() {
  return useQuery({
    queryKey: favoriteKeys.spots(),
    queryFn: ({ signal }) => listFavoriteSpots(signal),
    select: (page) => page.data,
  });
}

interface ToggleFavoriteVariables {
  kind: FavoriteKind;
  id: string;
  /** Estado de agora: salvo vira removido e vice-versa. */
  saved: boolean;
}

/** Salva ou tira dos favoritos e atualiza os corações e a tela de favoritos. */
function useToggleFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ kind, id, saved }: ToggleFavoriteVariables) =>
      saved ? removeFavorite(kind, id) : saveFavorite(kind, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: favoriteKeys.all }),
  });
}

export {
  favoriteKeys,
  useFavoriteDestinations,
  useFavoriteIds,
  useFavoriteSpots,
  useToggleFavorite,
};
