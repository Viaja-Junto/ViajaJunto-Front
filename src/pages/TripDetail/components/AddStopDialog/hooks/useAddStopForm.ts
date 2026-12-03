import { useState } from 'react';
import { useZodForm } from '@/hooks/useZodForm';
import type { Destination } from '@/services/destinations/types';
import { addStopFormSchema } from '@/services/tripDestinations/schemas';
import { useCreateTripDestination } from '@/services/tripDestinations/queries';
import type { TripDestination } from '@/services/tripDestinations/types';
import type { Trip } from '@/services/trips/types';
import { getErrorMessage } from '@/utils/errorMessage';
import { nextStopOrder } from '@/utils/itinerary';
import { toast } from '@/stores/useToastStore';

interface UseAddStopFormOptions {
  trip: Trip;
  stops: TripDestination[];
  onAdded: () => void;
}

/** Formulário "Nova parada": a parada entra no fim do roteiro. */
function useAddStopForm({ trip, stops, onAdded }: UseAddStopFormOptions) {
  const form = useZodForm(addStopFormSchema, {
    defaultValues: { destinationId: '', arrival: '', departure: '' },
  });
  // O formulário guarda só o id; o campo de busca precisa do destino para mostrar o nome.
  const [destination, setDestination] = useState<Destination | null>(null);
  const create = useCreateTripDestination();

  const onSubmit = form.handleSubmit((values) =>
    create.mutate(
      { ...values, tripId: trip.id, order: nextStopOrder(stops) },
      {
        onSuccess: () => {
          toast('Parada adicionada');
          onAdded();
        },
      }
    )
  );

  return {
    form,
    destination,
    setDestination,
    onSubmit,
    submitting: create.isPending,
    errorMessage: create.isError ? getErrorMessage(create.error) : null,
  };
}

export { useAddStopForm };
