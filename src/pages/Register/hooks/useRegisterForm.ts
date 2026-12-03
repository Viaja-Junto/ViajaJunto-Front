import { useZodForm } from '@/hooks/useZodForm';
import { ApiError } from '@/services/api';
import { useRegister } from '@/services/auth/queries';
import { registerBodySchema } from '@/services/auth/schemas';
import type { RegisterBody } from '@/services/auth/types';
import { getErrorMessage } from '@/utils/errorMessage';

const EMAIL_IN_USE = 'Já existe uma conta com este e-mail. Entre com ela ou use outro e-mail.';

/** Formulário de cadastro. E-mail repetido (409) vira erro do campo; o resto vai para o topo. */
function useRegisterForm() {
  const form = useZodForm(registerBodySchema, {
    defaultValues: { name: '', email: '', password: '' },
  });
  const registerAccount = useRegister();

  function handleError(error: unknown) {
    if (error instanceof ApiError && error.status === 409) {
      form.setError('email', { message: EMAIL_IN_USE }, { shouldFocus: true });
    }
  }

  const onSubmit = form.handleSubmit((values: RegisterBody) =>
    registerAccount.mutate(values, { onError: handleError })
  );

  const { error } = registerAccount;
  const isEmailInUse = error instanceof ApiError && error.status === 409;

  return {
    form,
    onSubmit,
    submitting: registerAccount.isPending,
    errorMessage: registerAccount.isError && !isEmailInUse ? getErrorMessage(error) : null,
  };
}

export { EMAIL_IN_USE, useRegisterForm };
