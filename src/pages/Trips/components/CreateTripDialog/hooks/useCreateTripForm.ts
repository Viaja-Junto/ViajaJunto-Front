import { DEFAULT_CURRENCY } from '@/constants/currencies';
import { useZodForm } from '@/hooks/useZodForm';
import { createTripBodySchema } from '@/services/trips/schemas';
import { useCreateTrip } from '@/services/trips/queries';
import type { Trip } from '@/services/trips/types';
import { getErrorMessage } from '@/utils/errorMessage';

/** Formulário de nova viagem. Ao criar, avisa quem abriu o diálogo. */
function useCreateTripForm(onCreated: (trip: Trip) => void) {
  const form = useZodForm(createTripBodySchema, {
    defaultValues: { name: '', startDate: '', endDate: '', currency: DEFAULT_CURRENCY },
  });
  const createTrip = useCreateTrip();

  const onSubmit = form.handleSubmit((values) =>
    createTrip.mutate(values, { onSuccess: onCreated })
  );

  return {
    form,
    onSubmit,
    submitting: createTrip.isPending,
    errorMessage: createTrip.isError ? getErrorMessage(createTrip.error) : null,
  };
}

export { useCreateTripForm };
