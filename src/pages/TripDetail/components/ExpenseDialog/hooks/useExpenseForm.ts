import { useZodForm } from '@/hooks/useZodForm';
import { spotCategorySchema } from '@/services/touristSpots/schemas';
import { addExpenseFormSchema } from '@/services/tripExpenses/schemas';
import { useCreateTripExpense, useUpdateTripExpense } from '@/services/tripExpenses/queries';
import type { TripExpense } from '@/services/tripExpenses/types';
import { getErrorMessage } from '@/utils/errorMessage';
import { parseCost } from '@/utils/money';

interface UseExpenseFormOptions {
  tripId: string;
  /** Quem está na viagem: numa despesa nova, todos começam marcados e quem está logado pagou. */
  peopleIds: string[];
  myId: string | undefined;
  /** Despesa em edição. Sem ela, o formulário cria uma nova. */
  expense: TripExpense | null;
  onSaved: () => void;
}

function defaultValues({ peopleIds, myId, expense }: UseExpenseFormOptions) {
  if (expense) {
    return {
      description: expense.description,
      amount: String(expense.amount).replace('.', ','),
      payerId: expense.payerId,
      spentOn: expense.spentOn?.slice(0, 10) ?? '',
      category: expense.category ?? '',
      participantIds: expense.shares.map((share) => share.userId),
    };
  }

  return {
    description: '',
    amount: '',
    payerId: myId && peopleIds.includes(myId) ? myId : '',
    spentOn: '',
    category: '',
    participantIds: peopleIds,
  };
}

/** "Adicionar despesa" ou "Editar despesa", dividida igual entre as pessoas escolhidas. */
function useExpenseForm(options: UseExpenseFormOptions) {
  const { tripId, expense, onSaved } = options;
  const form = useZodForm(addExpenseFormSchema, { defaultValues: defaultValues(options) });
  const create = useCreateTripExpense();
  const update = useUpdateTripExpense();
  const mutation = expense ? update : create;

  const onSubmit = form.handleSubmit((values) => {
    const category = spotCategorySchema.safeParse(values.category);
    const body = {
      payerId: values.payerId,
      amount: parseCost(values.amount) ?? 0,
      description: values.description,
      category: category.success ? category.data : undefined,
      spentOn: values.spentOn || undefined,
      splitType: 'EQUAL' as const,
      participantIds: values.participantIds,
    };

    if (expense) {
      update.mutate({ expenseId: expense.id, body }, { onSuccess: onSaved });
      return;
    }

    create.mutate({ ...body, tripId }, { onSuccess: onSaved });
  });

  return {
    form,
    onSubmit,
    submitting: mutation.isPending,
    errorMessage: mutation.isError ? getErrorMessage(mutation.error) : null,
  };
}

export { useExpenseForm };
