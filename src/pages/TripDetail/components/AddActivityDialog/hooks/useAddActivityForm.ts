import { useZodForm } from '@/hooks/useZodForm';
import { ApiError } from '@/services/api';
import { addActivityFormSchema } from '@/services/tripActivities/schemas';
import { useCreateTripActivity } from '@/services/tripActivities/queries';
import { toActivityDateTime } from '@/utils/activities';
import { getErrorMessage } from '@/utils/errorMessage';
import { parseCost } from '@/utils/money';

/** O horário escolhido caiu fora da estadia (a API compara em UTC: perto da meia-noite). */
const OUTSIDE_STAY_MESSAGE = 'Esse horário cai fora da estadia nessa parada. Escolha outro.';

function addActivityErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 422) {
    return OUTSIDE_STAY_MESSAGE;
  }

  return getErrorMessage(error);
}

/** Formulário "Adicionar atividade": monta o corpo da API a partir dos campos de texto. */
function useAddActivityForm(tripDestinationId: string, onAdded: () => void) {
  const form = useZodForm(addActivityFormSchema, {
    defaultValues: { touristSpotId: '', day: '', time: '', duration: '', cost: '' },
  });
  const create = useCreateTripActivity();

  const onSubmit = form.handleSubmit(({ touristSpotId, day, time, duration, cost }) =>
    create.mutate(
      {
        tripDestinationId,
        touristSpotId,
        dateTime: toActivityDateTime(day, time),
        durationMinutes: duration ? Number(duration) : undefined,
        expectedCost: parseCost(cost),
      },
      { onSuccess: onAdded }
    )
  );

  return {
    form,
    onSubmit,
    submitting: create.isPending,
    errorMessage: create.isError ? addActivityErrorMessage(create.error) : null,
  };
}

export { useAddActivityForm };
