import { useZodForm } from '@/hooks/useZodForm';
import { ApiError } from '@/services/api';
import { useLogin } from '@/services/auth/queries';
import { loginBodySchema } from '@/services/auth/schemas';
import { getErrorMessage } from '@/utils/errorMessage';

const WRONG_CREDENTIALS = 'E-mail ou senha incorretos. Confira e tente de novo.';

/** Texto do erro de login: 401 aqui é senha ou e-mail errado, não sessão expirada. */
function getLoginErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 401) {
    return WRONG_CREDENTIALS;
  }

  return getErrorMessage(error);
}

/** Formulário de login. Ao dar certo, a rota de visitante leva para a rota de volta. */
function useLoginForm() {
  const form = useZodForm(loginBodySchema, { defaultValues: { email: '', password: '' } });
  const login = useLogin();

  const onSubmit = form.handleSubmit((values) => login.mutate(values));

  return {
    form,
    onSubmit,
    submitting: login.isPending,
    errorMessage: login.isError ? getLoginErrorMessage(login.error) : null,
  };
}

export { getLoginErrorMessage, useLoginForm };
