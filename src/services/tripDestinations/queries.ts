import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createTripDestination,
  deleteTripDestination,
  listTripDestinations,
} from '@/services/tripDestinations';
import type { CreateTripDestinationBody } from '@/services/tripDestinations/types';

/** O máximo por página da API. Um roteiro de viagem não chega perto disso. */
const ITINERARY_LIMIT = 100;

const tripDestinationKeys = {
  all: ['trip-destinations'] as const,
  list: (tripId: string) => [...tripDestinationKeys.all, 'list', tripId] as const,
};

/** Roteiro da viagem: as paradas, na ordem que a API devolve. */
function useTripDestinations(tripId: string) {
  return useQuery({
    queryKey: tripDestinationKeys.list(tripId),
    queryFn: ({ signal }) => listTripDestinations({ tripId, limit: ITINERARY_LIMIT }, signal),
    select: (page) => page.data,
  });
}

function useCreateTripDestination() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CreateTripDestinationBody) => createTripDestination(body),
    onSuccess: (_stop, body) =>
      queryClient.invalidateQueries({ queryKey: tripDestinationKeys.list(body.tripId) }),
  });
}

function useDeleteTripDestination(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTripDestination,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripDestinationKeys.list(tripId) }),
  });
}

export {
  ITINERARY_LIMIT,
  tripDestinationKeys,
  useCreateTripDestination,
  useDeleteTripDestination,
  useTripDestinations,
};
