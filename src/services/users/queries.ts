import { useQueries } from '@tanstack/react-query';
import type { CurrentUser } from '@/services/auth/types';
import { getUser } from '@/services/users';

const userKeys = {
  all: ['users'] as const,
  detail: (id: string) => [...userKeys.all, 'detail', id] as const,
};

/** Várias contas pelo id (os membros só trazem o `userId`), num mapa por id. */
function useUsers(ids: string[]) {
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: userKeys.detail(id),
      queryFn: ({ signal }: { signal: AbortSignal }) => getUser(id, signal),
    })),
    combine: (results) => ({
      byId: new Map<string, CurrentUser>(
        results.flatMap((result) => (result.data ? [[result.data.id, result.data] as const] : []))
      ),
      isPending: results.some((result) => result.isPending),
      isFetching: results.some((result) => result.isFetching),
      error: results.find((result) => result.error)?.error ?? null,
      refetch: () => Promise.all(results.map((result) => result.refetch())),
    }),
  });
}

export { userKeys, useUsers };
