import { Controller } from 'react-hook-form';
import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import SelectField from '@/components/SelectField';
import TextField from '@/components/TextField';
import { SPOT_CATEGORY_LABEL } from '@/constants/categories';
import { useAddExpenseForm } from '@/pages/TripDetail/components/AddExpenseDialog/hooks/useAddExpenseForm';
import PeoplePicker from '@/pages/TripDetail/components/PeoplePicker';
import { spotCategorySchema } from '@/services/touristSpots/schemas';
import type { Trip } from '@/services/trips/types';
import { stayDayOptions } from '@/utils/activities';
import type { TripPerson } from '@/utils/tripPeople';

const CATEGORY_OPTIONS = [
  { value: '', label: 'Sem categoria' },
  ...spotCategorySchema.options.map((category) => ({
    value: category,
    label: SPOT_CATEGORY_LABEL[category],
  })),
];

interface AddExpenseFormProps {
  trip: Trip;
  people: TripPerson[];
  onClose: () => void;
}

function AddExpenseForm({ trip, people, onClose }: AddExpenseFormProps) {
  const me = people.find((person) => person.isYou);
  const { form, onSubmit, submitting, errorMessage } = useAddExpenseForm({
    tripId: trip.id,
    peopleIds: people.map((person) => person.userId),
    myId: me?.userId,
    onAdded: onClose,
  });
  const { errors } = form.formState;
  const days = stayDayOptions(trip.startDate, trip.endDate);
  const payerOptions = people.map((person) => ({
    value: person.userId,
    label: person.isYou ? `${person.name} (você)` : person.name,
  }));

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-md">
      {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
      <TextField
        label="Descrição"
        placeholder="Jantar no Mercado Público"
        autoComplete="off"
        error={errors.description?.message}
        {...form.register('description')}
      />
      <div className="grid gap-md sm:grid-cols-2">
        <TextField
          label="Valor"
          inputMode="decimal"
          placeholder="0,00"
          hint={`Em ${trip.currency}.`}
          error={errors.amount?.message}
          {...form.register('amount')}
        />
        <Controller
          control={form.control}
          name="payerId"
          render={({ field, fieldState }) => (
            <SelectField
              label="Quem pagou"
              options={payerOptions}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
      </div>
      <div className="grid gap-md sm:grid-cols-2">
        {days.length > 0 && (
          <Controller
            control={form.control}
            name="spentOn"
            render={({ field }) => (
              <SelectField
                label="Dia"
                hint="Opcional"
                options={[{ value: '', label: 'Sem dia' }, ...days]}
                placeholder="Sem dia"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
        )}
        <Controller
          control={form.control}
          name="category"
          render={({ field }) => (
            <SelectField
              label="Categoria"
              hint="Opcional; compara com o orçamento."
              options={CATEGORY_OPTIONS}
              placeholder="Sem categoria"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      </div>
      <Controller
        control={form.control}
        name="participantIds"
        render={({ field, fieldState }) => (
          <PeoplePicker
            legend="Dividir igual entre"
            people={people}
            value={field.value}
            onChange={field.onChange}
            error={fieldState.error?.message}
          />
        )}
      />
      <div className="mt-xs flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
        <Button variant="ghost" className="h-11 px-5" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" loading={submitting}>
          Adicionar despesa
        </Button>
      </div>
    </form>
  );
}

interface AddExpenseDialogProps extends AddExpenseFormProps {
  open: boolean;
}

/** "Adicionar despesa": quanto foi, quem pagou e com quem dividir (em partes iguais). */
function AddExpenseDialog({ open, onClose, trip, people }: AddExpenseDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Adicionar despesa"
      description="Registre o que alguém pagou. O valor é dividido igual entre quem você marcar."
    >
      <AddExpenseForm trip={trip} people={people} onClose={onClose} />
    </Dialog>
  );
}

export default AddExpenseDialog;
