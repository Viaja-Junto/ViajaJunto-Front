import { useState } from 'react';
import { useZodForm } from '@/hooks/useZodForm';
import { ApiError } from '@/services/api';
import type { CurrentUser } from '@/services/auth/types';
import { updateUserBodySchema } from '@/services/users/schemas';
import { useUpdateProfile } from '@/services/users/queries';
import { getErrorMessage } from '@/utils/errorMessage';

/** Quanto tempo o "Dados salvos" fica no botão. */
const SAVED_FEEDBACK_MS = 2500;

function profileErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 409) {
    return 'Esse e-mail já é de outra conta.';
  }

  return getErrorMessage(error);
}

/** "Seus dados": nome e e-mail, a partir da conta atual. */
function useProfileForm(user: CurrentUser) {
  const form = useZodForm(updateUserBodySchema, {
    defaultValues: { name: user.name, email: user.email },
  });
  const update = useUpdateProfile(user.id);
  const [saved, setSaved] = useState(false);

  const onSubmit = form.handleSubmit((values) =>
    update.mutate(values, {
      onSuccess: () => {
        form.reset(values);
        setSaved(true);
        setTimeout(() => setSaved(false), SAVED_FEEDBACK_MS);
      },
    })
  );

  return {
    form,
    onSubmit,
    saving: update.isPending,
    saved,
    errorMessage: update.isError ? profileErrorMessage(update.error) : null,
  };
}

export { useProfileForm };
