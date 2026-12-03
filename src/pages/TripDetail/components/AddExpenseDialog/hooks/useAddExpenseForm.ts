import { useZodForm } from '@/hooks/useZodForm';
import { spotCategorySchema } from '@/services/touristSpots/schemas';
import { addExpenseFormSchema } from '@/services/tripExpenses/schemas';
import { useCreateTripExpense } from '@/services/tripExpenses/queries';
import { getErrorMessage } from '@/utils/errorMessage';
import { parseCost } from '@/utils/money';

interface UseAddExpenseFormOptions {
  tripId: string;
  /** Quem está na viagem: todos começam marcados para dividir, e quem está logado pagou. */
  peopleIds: string[];
  myId: string | undefined;
  onAdded: () => void;
}

/** Formulário "Adicionar despesa", dividida igual entre as pessoas escolhidas. */
function useAddExpenseForm({ tripId, peopleIds, myId, onAdded }: UseAddExpenseFormOptions) {
  const form = useZodForm(addExpenseFormSchema, {
    defaultValues: {
      description: '',
      amount: '',
      payerId: myId && peopleIds.includes(myId) ? myId : '',
      spentOn: '',
      category: '',
      participantIds: peopleIds,
    },
  });
  const create = useCreateTripExpense();

  const onSubmit = form.handleSubmit((values) => {
    const category = spotCategorySchema.safeParse(values.category);

    create.mutate(
      {
        tripId,
        payerId: values.payerId,
        amount: parseCost(values.amount) ?? 0,
        description: values.description,
        category: category.success ? category.data : undefined,
        spentOn: values.spentOn || undefined,
        splitType: 'EQUAL',
        participantIds: values.participantIds,
      },
      { onSuccess: onAdded }
    );
  });

  return {
    form,
    onSubmit,
    submitting: create.isPending,
    errorMessage: create.isError ? getErrorMessage(create.error) : null,
  };
}

export { useAddExpenseForm };
