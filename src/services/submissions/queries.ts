import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { destinationKeys } from '@/services/destinations/queries';
import {
  approveSubmission,
  createDestination,
  createTouristSpot,
  deleteSubmission,
  listMyDestinations,
  listMySpots,
  listPendingDestinations,
  listPendingSpots,
  rejectSubmission,
  uploadPlacePhoto,
} from '@/services/submissions';
import type {
  SubmissionKind,
  SuggestDestinationBody,
  SuggestSpotBody,
} from '@/services/submissions/types';
import { touristSpotKeys } from '@/services/touristSpots/queries';

const submissionKeys = {
  all: ['submissions'] as const,
  mine: (kind: SubmissionKind) => [...submissionKeys.all, 'mine', kind] as const,
  moderation: (kind: SubmissionKind) => [...submissionKeys.all, 'moderation', kind] as const,
};

function useMyDestinations() {
  return useQuery({
    queryKey: submissionKeys.mine('destinations'),
    queryFn: ({ signal }) => listMyDestinations(signal),
    select: (page) => page.data,
  });
}

function useMySpots() {
  return useQuery({
    queryKey: submissionKeys.mine('tourist-spots'),
    queryFn: ({ signal }) => listMySpots(signal),
    select: (page) => page.data,
  });
}

function usePendingDestinations() {
  return useQuery({
    queryKey: submissionKeys.moderation('destinations'),
    queryFn: ({ signal }) => listPendingDestinations(signal),
    select: (page) => page.data,
  });
}

function usePendingSpots() {
  return useQuery({
    queryKey: submissionKeys.moderation('tourist-spots'),
    queryFn: ({ signal }) => listPendingSpots(signal),
    select: (page) => page.data,
  });
}

/** Sugestões, a fila e o catálogo mudam juntos (aprovar publica o lugar). */
function useInvalidateCatalog() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: submissionKeys.all }),
      queryClient.invalidateQueries({ queryKey: destinationKeys.all }),
      queryClient.invalidateQueries({ queryKey: touristSpotKeys.all }),
    ]);
}

type SuggestVariables =
  | { kind: 'destinations'; body: SuggestDestinationBody; photo: File | null }
  | { kind: 'tourist-spots'; body: SuggestSpotBody; photo: File | null };

/** Cria a sugestão e, se houver, sobe a foto depois. */
function useSuggestPlace() {
  const invalidate = useInvalidateCatalog();

  return useMutation({
    mutationFn: async (variables: SuggestVariables) => {
      const created =
        variables.kind === 'destinations'
          ? await createDestination(variables.body)
          : await createTouristSpot(variables.body);

      // A sugestão já foi criada: se a foto falhar (ex.: armazenamento fora do ar), ela segue sem foto.
      const photoFailed = variables.photo
        ? await uploadPlacePhoto(variables.kind, created.id, variables.photo).then(
            () => false,
            () => true
          )
        : false;

      return { created, photoFailed };
    },
    onSuccess: invalidate,
  });
}

interface ReviewVariables {
  kind: SubmissionKind;
  id: string;
  /** Com motivo, recusa; sem, aprova. */
  reason?: string;
}

function useReviewSubmission() {
  const invalidate = useInvalidateCatalog();

  return useMutation({
    mutationFn: ({ kind, id, reason }: ReviewVariables) =>
      reason === undefined ? approveSubmission(kind, id) : rejectSubmission(kind, id, reason),
    onSuccess: invalidate,
  });
}

interface DeleteVariables {
  kind: SubmissionKind;
  id: string;
}

function useDeleteSubmission() {
  const invalidate = useInvalidateCatalog();

  return useMutation({
    mutationFn: ({ kind, id }: DeleteVariables) => deleteSubmission(kind, id),
    onSuccess: invalidate,
  });
}

export {
  submissionKeys,
  useDeleteSubmission,
  useMyDestinations,
  useMySpots,
  usePendingDestinations,
  usePendingSpots,
  useReviewSubmission,
  useSuggestPlace,
};
