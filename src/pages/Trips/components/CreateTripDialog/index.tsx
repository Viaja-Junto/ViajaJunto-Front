import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import SelectField from '@/components/SelectField';
import TextField from '@/components/TextField';
import { CURRENCIES } from '@/constants/currencies';
import { useCreateTripForm } from '@/pages/Trips/components/CreateTripDialog/hooks/useCreateTripForm';
import type { Trip } from '@/services/trips/types';

const CURRENCY_OPTIONS = CURRENCIES.map(({ code, label }) => ({ value: code, label }));

interface CreateTripFormProps {
  onCancel: () => void;
  onCreated: (trip: Trip) => void;
}

function CreateTripForm({ onCancel, onCreated }: CreateTripFormProps) {
  const { form, onSubmit, submitting, errorMessage } = useCreateTripForm(onCreated);
  const { errors } = form.formState;

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-md">
      {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
      <TextField
        label="Nome da viagem"
        placeholder="Férias no Sul"
        autoComplete="off"
        error={errors.name?.message}
        {...form.register('name')}
      />
      <div className="grid gap-md sm:grid-cols-2">
        <TextField
          label="Ida"
          type="date"
          hint="Opcional"
          error={errors.startDate?.message}
          {...form.register('startDate')}
        />
        <TextField
          label="Volta"
          type="date"
          hint="Opcional"
          error={errors.endDate?.message}
          {...form.register('endDate')}
        />
      </div>
      <SelectField
        label="Moeda"
        options={CURRENCY_OPTIONS}
        hint="Orçamento e despesas da viagem ficam nesta moeda."
        error={errors.currency?.message}
        {...form.register('currency')}
      />
      <div className="mt-xs flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
        <Button variant="ghost" className="h-11 px-5" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" loading={submitting}>
          Criar viagem
        </Button>
      </div>
    </form>
  );
}

interface CreateTripDialogProps {
  open: boolean;
  onClose: () => void;
  onCreated: (trip: Trip) => void;
}

/** "Nova viagem": nome, datas e moeda. Membros, roteiro e orçamento vêm depois, na viagem. */
function CreateTripDialog({ open, onClose, onCreated }: CreateTripDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Nova viagem"
      description="Dê um nome agora. Datas e moeda podem mudar depois."
    >
      <CreateTripForm onCancel={onClose} onCreated={onCreated} />
    </Dialog>
  );
}

export default CreateTripDialog;
