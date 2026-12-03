import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import TextAreaField from '@/components/TextAreaField';
import { useZodForm } from '@/hooks/useZodForm';
import { rejectSubmissionSchema } from '@/services/submissions/schemas';
import { useReviewSubmission } from '@/services/submissions/queries';
import type { SubmissionKind } from '@/services/submissions/types';
import { getErrorMessage } from '@/utils/errorMessage';
import { toast } from '@/stores/useToastStore';

interface Target {
  kind: SubmissionKind;
  id: string;
  name: string;
}

interface RejectFormProps {
  target: Target;
  onClose: () => void;
}

function RejectForm({ target, onClose }: RejectFormProps) {
  const form = useZodForm(rejectSubmissionSchema, { defaultValues: { reason: '' } });
  const review = useReviewSubmission();
  const onSubmit = form.handleSubmit(({ reason }) =>
    review.mutate(
      { kind: target.kind, id: target.id, reason },
      {
        onSuccess: () => {
          toast('Sugestão recusada');
          onClose();
        },
      }
    )
  );

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-md">
      {review.isError && <FormAlert>{getErrorMessage(review.error)}</FormAlert>}
      <TextAreaField
        label="Motivo"
        hint="Quem sugeriu vê esse texto."
        error={form.formState.errors.reason?.message}
        {...form.register('reason')}
      />
      <div className="flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
        <Button variant="ghost" className="h-11 px-5" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" variant="danger" loading={review.isPending}>
          Recusar
        </Button>
      </div>
    </form>
  );
}

interface RejectDialogProps {
  target: Target | null;
  onClose: () => void;
}

/** Recusar uma sugestão: o motivo é obrigatório e vai para quem sugeriu. */
function RejectDialog({ target, onClose }: RejectDialogProps) {
  return (
    <Dialog
      open={target !== null}
      onClose={onClose}
      title="Recusar sugestão"
      description={target ? `Diga por que “${target.name}” não entra no Descobrir.` : undefined}
    >
      {target && <RejectForm target={target} onClose={onClose} />}
    </Dialog>
  );
}

export default RejectDialog;
export type { Target };
