import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Bell } from 'lucide-react';
import * as m from 'motion/react-m';
import { fadeRise, staggerList } from '@/animations/presets';
import Button from '@/components/Button';
import Popover from '@/components/Popover';
import SkeletonText from '@/components/SkeletonText';
import { tripPath } from '@/constants/routes';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadCount,
} from '@/services/notifications/queries';
import type { AppNotification } from '@/services/notifications/types';
import { cn } from '@/utils/cn';
import { formatRelativeTime, notificationMessage } from '@/utils/notifications';

/** Acima disso, o número do sino vira "9+". */
const BADGE_MAX = 9;

interface NotificationListProps {
  onOpen: (notification: AppNotification) => void;
}

function NotificationList({ onOpen }: NotificationListProps) {
  const { data, isPending, isError } = useNotifications(true);

  if (isPending) {
    return (
      <div
        aria-busy="true"
        aria-label="Carregando notificações"
        className="flex flex-col gap-sm p-sm"
      >
        <SkeletonText typography="type-body-sm" className="w-56" />
        <SkeletonText typography="type-body-sm" className="w-44" />
      </div>
    );
  }

  if (isError) {
    return (
      <p className="m-0 p-sm text-on-surface-muted type-body-sm">
        Não foi possível carregar as notificações.
      </p>
    );
  }

  if (data.length === 0) {
    return (
      <p className="m-0 p-sm text-on-surface-muted type-body-sm">Nenhuma notificação por aqui.</p>
    );
  }

  return (
    <m.ul
      variants={staggerList}
      initial="hidden"
      animate="visible"
      className="m-0 flex max-h-96 list-none flex-col overflow-y-auto p-0"
    >
      {data.map((notification) => (
        <m.li key={notification.id} variants={fadeRise}>
          <button
            type="button"
            aria-label={`${notificationMessage(notification)} ${formatRelativeTime(notification.createdAt)}${notification.read ? '' : ', não lida'}`}
            onClick={() => onOpen(notification)}
            className="flex w-full cursor-pointer items-start gap-sm rounded-sm px-sm py-2.5 text-left hover:bg-surface-sunken"
          >
            <span
              aria-hidden
              className={cn(
                'mt-1.5 size-2 shrink-0 rounded-full',
                notification.read ? 'bg-transparent' : 'bg-secondary'
              )}
            />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className={cn('type-body-sm', !notification.read && 'font-semibold')}>
                {notificationMessage(notification)}
              </span>
              <span className="text-on-surface-muted type-label-sm">
                {formatRelativeTime(notification.createdAt)}
              </span>
            </span>
          </button>
        </m.li>
      ))}
    </m.ul>
  );
}

/** Sino do topo (DS): o número de não lidas e o painel com as notificações mais recentes. */
function NotificationBell() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const unread = useUnreadCount().data ?? 0;
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const badge = unread > BADGE_MAX ? `${BADGE_MAX}+` : String(unread);

  function openNotification(notification: AppNotification) {
    setOpen(false);

    if (!notification.read) {
      markRead.mutate(notification.id);
    }

    if (notification.tripId) {
      void navigate(tripPath(notification.tripId));
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={unread > 0 ? `Notificações, ${unread} não lidas` : 'Notificações'}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="relative flex size-10 cursor-pointer items-center justify-center rounded-full text-on-surface-muted transition-colors duration-(--vj-duration-fast) hover:bg-surface-sunken hover:text-on-surface"
      >
        <Bell size={20} strokeWidth={1.75} aria-hidden />
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute top-1 right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-secondary px-1 text-on-primary type-label-sm"
          >
            {badge}
          </span>
        )}
      </button>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={triggerRef}
        aria-label="Notificações"
        className="flex w-[min(22rem,calc(100vw-1rem))] flex-col gap-xs"
      >
        <div className="flex items-center justify-between gap-sm px-sm pt-xs">
          <h2 className="m-0 type-title">Notificações</h2>
          {unread > 0 && (
            <Button
              variant="ghost"
              loading={markAll.isPending}
              onClick={() => markAll.mutate()}
              className="-mr-2 type-label-sm"
            >
              Marcar todas como lidas
            </Button>
          )}
        </div>
        <NotificationList onOpen={openNotification} />
      </Popover>
    </>
  );
}

export default NotificationBell;
