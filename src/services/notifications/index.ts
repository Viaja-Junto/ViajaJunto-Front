import { api } from '@/services/api';
import {
  markedReadSchema,
  notificationPageSchema,
  notificationSchema,
  unreadCountSchema,
} from '@/services/notifications/schemas';

/** Quantas notificações o painel do sino mostra (as mais recentes). */
const NOTIFICATIONS_LIMIT = 20;

function listNotifications(signal?: AbortSignal) {
  return api.get('/notifications', {
    schema: notificationPageSchema,
    params: { limit: NOTIFICATIONS_LIMIT },
    signal,
  });
}

function getUnreadCount(signal?: AbortSignal) {
  return api.get('/notifications/unread-count', { schema: unreadCountSchema, signal });
}

function markNotificationRead(id: string) {
  return api.patch(`/notifications/${encodeURIComponent(id)}/read`, { schema: notificationSchema });
}

function markAllNotificationsRead() {
  return api.patch('/notifications/read-all', { schema: markedReadSchema });
}

export { getUnreadCount, listNotifications, markAllNotificationsRead, markNotificationRead };
