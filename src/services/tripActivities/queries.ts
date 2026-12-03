import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createTripActivity,
  deleteTripActivity,
  listStopActivities,
  updateTripActivity,
} from '@/services/tripActivities';
import type { ActivityStatus, CreateTripActivityBody } from '@/services/tripActivities/types';

const tripActivityKeys = {
  all: ['trip-activities'] as const,
  stop: (tripDestinationId: string) =>
    [...tripActivityKeys.all, 'stop', tripDestinationId] as const,
};

function useStopActivities(tripDestinationId: string) {
  return useQuery({
    queryKey: tripActivityKeys.stop(tripDestinationId),
    queryFn: ({ signal }) => listStopActivities(tripDestinationId, signal),
    select: (page) => page.data,
  });
}

function useCreateTripActivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CreateTripActivityBody) => createTripActivity(body),
    onSuccess: (_activity, body) =>
      queryClient.invalidateQueries({ queryKey: tripActivityKeys.stop(body.tripDestinationId) }),
  });
}

interface UpdateStatusVariables {
  activityId: string;
  status: ActivityStatus;
}

function useUpdateActivityStatus(tripDestinationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ activityId, status }: UpdateStatusVariables) =>
      updateTripActivity(activityId, { status }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: tripActivityKeys.stop(tripDestinationId) }),
  });
}

function useDeleteTripActivity(tripDestinationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTripActivity,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: tripActivityKeys.stop(tripDestinationId) }),
  });
}

export {
  tripActivityKeys,
  useCreateTripActivity,
  useDeleteTripActivity,
  useStopActivities,
  useUpdateActivityStatus,
};
