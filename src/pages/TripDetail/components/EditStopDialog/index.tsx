import { useController } from 'react-hook-form';
import Button from '@/components/Button';
import DateRangeField from '@/components/DateRangeField';
import Dialog from '@/components/Dialog';
import FormAlert from '@/components/FormAlert';
import TextAreaField from '@/components/TextAreaField';
import { useEditStopForm } from '@/pages/TripDetail/components/EditStopDialog/hooks/useEditStopForm';
import type { Trip } from '@/services/trips/types';
import { toDateValue } from '@/utils/date';
import type { ItineraryStop } from '@/utils/itinerary';

const DATE_LABELS = { start: 'Chegada', end: 'Saída' };

interface EditStopFormProps {
  trip: Trip;
  item: ItineraryStop;
  onClose: () => void;
}

function EditStopForm({ trip, item, onClose }: EditStopFormProps) {
  const { form, onSubmit, submitting, errorMessage } = useEditStopForm(item.stop, onClose);
  const arrival = useController({ control: form.control, name: 'arrival' });
  const departure = useController({ control: form.control, name: 'departure' });

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-md">
      {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
      <DateRangeField
        labels={DATE_LABELS}
        hint="Opcional"
        value={{ start: arrival.field.value ?? '', end: departure.field.value ?? '' }}
        onChange={({ start, end }) => {
          arrival.field.onChange(start);
          departure.field.onChange(end);
        }}
        onBlur={() => {
          arrival.field.onBlur();
          departure.field.onBlur();
        }}
        errors={{
          start: arrival.fieldState.error?.message,
          end: departure.fieldState.error?.message,
        }}
        min={toDateValue(trip.startDate)}
        max={toDateValue(trip.endDate)}
        defaultFocus={toDateValue(item.stop.arrival) ?? toDateValue(trip.startDate)}
      />
      <TextAreaField
        label="Anotações"
        hint="Opcional. Hospedagem, o que não perder, como chegar."
        error={form.formState.errors.description?.message}
        {...form.register('description')}
      />
      <div className="mt-xs flex flex-col-reverse gap-sm sm:flex-row sm:justify-end">
        <Button variant="ghost" className="h-11 px-5" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" loading={submitting}>
          Salvar
        </Button>
      </div>
    </form>
  );
}

interface EditStopDialogProps {
  trip: Trip;
  /** Parada em edição; `null` fecha o diálogo. */
  item: ItineraryStop | null;
  onClose: () => void;
}

/** "Editar parada": as datas de chegada e saída e as anotações. O destino não muda. */
function EditStopDialog({ trip, item, onClose }: EditStopDialogProps) {
  return (
    <Dialog
      open={item !== null}
      onClose={onClose}
      title={item ? `Editar ${item.destination.name}` : 'Editar parada'}
      description="Datas e anotações da parada. Para trocar a cidade, remova e adicione outra."
    >
      {item && <EditStopForm trip={trip} item={item} onClose={onClose} />}
    </Dialog>
  );
}

export default EditStopDialog;
