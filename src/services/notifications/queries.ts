import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getUnreadCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/services/notifications';
import { useIsAuthenticated } from '@/stores/useSessionStore';

/** De quanto em quanto tempo o sino confere se chegou algo novo. */
const UNREAD_POLL_MS = 60_000;

const notificationKeys = {
  all: ['notifications'] as const,
  list: () => [...notificationKeys.all, 'list'] as const,
  unread: () => [...notificationKeys.all, 'unread'] as const,
};

/** Não lidas, para o número no sino. Confere de tempos em tempos enquanto a pessoa está logada. */
function useUnreadCount() {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: notificationKeys.unread(),
    queryFn: ({ signal }) => getUnreadCount(signal),
    enabled: isAuthenticated,
    refetchInterval: UNREAD_POLL_MS,
    select: (data) => data.unread,
  });
}

/** As notificações mais recentes. Só busca com o painel aberto. */
function useNotifications(enabled: boolean) {
  return useQuery({
    queryKey: notificationKeys.list(),
    queryFn: ({ signal }) => listNotifications(signal),
    enabled,
    select: (page) => page.data,
  });
}

function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}

function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  });
}

export {
  notificationKeys,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadCount,
};
