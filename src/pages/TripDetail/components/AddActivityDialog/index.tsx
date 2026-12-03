import { Controller } from 'react-hook-form';
import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import SelectField from '@/components/SelectField';
import TextField from '@/components/TextField';
import { useAddActivityForm } from '@/pages/TripDetail/components/AddActivityDialog/hooks/useAddActivityForm';
import type { Destination } from '@/services/destinations/types';
import { useDestinationSpots } from '@/services/touristSpots/queries';
import type { TripDestination } from '@/services/tripDestinations/types';
import { durationOptions, stayDayOptions, timeOptions, type Option } from '@/utils/activities';

const TIMES = timeOptions();
const DURATIONS = durationOptions();

interface AddActivityFormProps {
  stop: TripDestination;
  destination: Destination;
  currency: string;
  onClose: () => void;
}

function AddActivityForm({ stop, destination, currency, onClose }: AddActivityFormProps) {
  const spots = useDestinationSpots(destination.id, true);
  const { form, onSubmit, submitting, errorMessage } = useAddActivityForm(stop.id, onClose);
  const { errors } = form.formState;
  const days = stayDayOptions(stop.arrival, stop.departure);
  const spotOptions: Option[] = (spots.data ?? []).map((spot) => ({
    value: spot.id,
    label: spot.name,
  }));
  const noSpots = !spots.isPending && spotOptions.length === 0;

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-md">
      {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
      {noSpots ? (
        <p className="m-0 rounded-lg bg-surface-sunken p-md text-on-surface-muted type-body">
          {`Ainda não há pontos turísticos publicados em ${destination.name}.`}
        </p>
      ) : (
        <Controller
          control={form.control}
          name="touristSpotId"
          render={({ field, fieldState }) => (
            <SelectField
              label="Ponto turístico"
              options={spotOptions}
              placeholder={spots.isPending ? 'Carregando pontos…' : 'Escolher'}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />
      )}
      {/* Parada sem datas: a atividade fica sem horário. */}
      {days.length > 0 && (
        <div className="grid gap-md sm:grid-cols-2">
          <Controller
            control={form.control}
            name="day"
            render={({ field }) => (
              <SelectField
                label="Dia"
                options={[{ value: '', label: 'Sem dia' }, ...days]}
                placeholder="Sem dia"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          <Controller
            control={form.control}
            name="time"
            render={({ field, fieldState }) => (
              <SelectField
                label="Horário"
                options={[{ value: '', label: 'Sem horário' }, ...TIMES]}
                placeholder="Sem horário"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={fieldState.error?.message}
              />
            )}
          />
        </div>
      )}
      <div className="grid gap-md sm:grid-cols-2">
        <Controller
          control={form.control}
          name="duration"
          render={({ field }) => (
            <SelectField
              label="Duração"
              hint="Opcional"
              options={[{ value: '', label: 'Sem duração' }, ...DURATIONS]}
              placeholder="Sem duração"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        <TextField
          label="Custo por pessoa"
          inputMode="decimal"
          placeholder="0,00"
          hint={`Em ${currency}. Opcional; 0 se for de graça.`}
          error={errors.cost?.message}
          {...form.register('cost')}
        />
      </div>
      <div className="mt-xs flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
        <Button variant="ghost" className="h-11 px-5" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" loading={submitting} disabled={noSpots}>
          Adicionar atividade
        </Button>
      </div>
    </form>
  );
}

interface AddActivityDialogProps extends AddActivityFormProps {
  open: boolean;
}

/** "Adicionar atividade": um ponto turístico do destino, com dia e horário dentro da estadia. */
function AddActivityDialog({ open, onClose, ...props }: AddActivityDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Adicionar atividade"
      description={`O que a turma vai fazer em ${props.destination.name}. Entra como “em aberto” até alguém confirmar.`}
    >
      <AddActivityForm {...props} onClose={onClose} />
    </Dialog>
  );
}

export default AddActivityDialog;
