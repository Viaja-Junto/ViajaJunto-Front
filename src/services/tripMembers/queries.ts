import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { listTripMembers, removeTripMember, updateTripMember } from '@/services/tripMembers';
import type { MemberPermission } from '@/services/tripMembers/types';

const tripMemberKeys = {
  all: ['trip-members'] as const,
  list: (tripId: string) => [...tripMemberKeys.all, 'list', tripId] as const,
};

/** Convidados da viagem. Qualquer membro pode ver; só o dono gerencia. */
function useTripMembers(tripId: string) {
  return useQuery({
    queryKey: tripMemberKeys.list(tripId),
    queryFn: ({ signal }) => listTripMembers(tripId, signal),
    select: (page) => page.data,
  });
}

interface UpdatePermissionVariables {
  memberId: string;
  permission: MemberPermission;
}

function useUpdateMemberPermission(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ memberId, permission }: UpdatePermissionVariables) =>
      updateTripMember(memberId, { permission }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripMemberKeys.list(tripId) }),
  });
}

function useRemoveMember(tripId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removeTripMember,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: tripMemberKeys.list(tripId) }),
  });
}

export { tripMemberKeys, useRemoveMember, useTripMembers, useUpdateMemberPermission };
