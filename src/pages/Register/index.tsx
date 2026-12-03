import { Link, useSearchParams } from 'react-router';
import AuthCard from '@/components/AuthCard';
import Button from '@/components/Button';
import FormAlert from '@/components/FormAlert';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import PasswordField from '@/components/PasswordField';
import TextField from '@/components/TextField';
import { REDIRECT_PARAM, ROUTES } from '@/constants/routes';
import { PASSWORD_MAX, PASSWORD_MIN } from '@/services/auth/schemas';
import { useRegisterForm } from '@/pages/Register/hooks/useRegisterForm';
import { pageTitle } from '@/utils/pageTitle';
import { withRedirect } from '@/utils/redirect';

function Register() {
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get(REDIRECT_PARAM);
  const { form, onSubmit, submitting, errorMessage } = useRegisterForm();
  const { errors } = form.formState;

  return (
    <AuthCard
      showBack
      title="Criar conta"
      description="Planeje o roteiro e divida as despesas com a turma."
    >
      <title>{pageTitle('Criar conta')}</title>
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-md">
        {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
        <TextField
          label="Nome"
          autoComplete="name"
          hint="É como a turma vai ver você nas viagens."
          error={errors.name?.message}
          {...form.register('name')}
        />
        <TextField
          label="E-mail"
          type="email"
          autoComplete="email"
          inputMode="email"
          error={errors.email?.message}
          {...form.register('email')}
        />
        <PasswordField
          label="Senha"
          autoComplete="new-password"
          hint={`Entre ${PASSWORD_MIN} e ${PASSWORD_MAX} caracteres.`}
          error={errors.password?.message}
          {...form.register('password')}
        />
        <Button type="submit" loading={submitting} className="mt-xs w-full">
          Criar conta
        </Button>
      </form>
      <GoogleSignInButton />
      <p className="m-0 text-center text-on-surface-muted type-body-sm">
        Já tem conta?{' '}
        <Link to={withRedirect(ROUTES.login, redirectTo)} className="text-on-surface type-label">
          Entrar
        </Link>
      </p>
    </AuthCard>
  );
}

export default Register;
