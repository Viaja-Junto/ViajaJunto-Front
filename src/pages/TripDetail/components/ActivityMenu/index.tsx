import { useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import Button from '@/components/Button';
import Popover from '@/components/Popover';
import { useDeleteTripActivity, useUpdateActivityStatus } from '@/services/tripActivities/queries';
import type { TripActivity } from '@/services/tripActivities/types';
import { cn } from '@/utils/cn';
import { toast, toastError } from '@/stores/useToastStore';

interface ActivityMenuProps {
  activity: TripActivity;
  name: string;
  onEdit: () => void;
}

const ITEM_CLASSES =
  'flex h-11 w-full cursor-pointer items-center rounded-sm px-sm text-left type-body hover:bg-surface-sunken';

/** Ações de uma atividade (para quem edita): editar, confirmar, voltar para "em aberto" ou remover. */
function ActivityMenu({ activity, name, onEdit }: ActivityMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const update = useUpdateActivityStatus(activity.tripDestinationId);
  const remove = useDeleteTripActivity(activity.tripDestinationId);
  const pending = activity.status === 'PENDING';

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function toggleStatus() {
    close();
    update.mutate(
      { activityId: activity.id, status: pending ? 'CONFIRMED' : 'PENDING' },
      {
        onSuccess: () =>
          toast(pending ? 'Atividade confirmada' : 'Atividade voltou para em aberto'),
        onError: () => toastError('Não deu para mudar a atividade. Tente de novo.'),
      }
    );
  }

  function handleEdit() {
    close();
    onEdit();
  }

  function handleRemove() {
    close();
    remove.mutate(activity.id, {
      onSuccess: () => toast('Atividade removida'),
      onError: () => toastError('Não deu para remover a atividade. Tente de novo.'),
    });
  }

  return (
    <>
      <Button
        ref={triggerRef}
        variant="ghost"
        loading={update.isPending || remove.isPending}
        aria-label={`Ações de ${name}`}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="-mr-1 size-10 shrink-0 p-0 text-on-surface-muted"
      >
        <MoreHorizontal size={18} strokeWidth={1.75} aria-hidden />
      </Button>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={triggerRef}
        aria-label={`Ações de ${name}`}
        className="w-60"
      >
        <button type="button" onClick={handleEdit} className={ITEM_CLASSES}>
          Editar atividade
        </button>
        <button type="button" onClick={toggleStatus} className={ITEM_CLASSES}>
          {pending ? 'Marcar como confirmada' : 'Voltar para em aberto'}
        </button>
        <div aria-hidden className="mx-sm my-xs h-px bg-outline" />
        <button type="button" onClick={handleRemove} className={cn(ITEM_CLASSES, 'text-error')}>
          Remover atividade
        </button>
      </Popover>
    </>
  );
}

export default ActivityMenu;
