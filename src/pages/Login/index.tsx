import { Link, useSearchParams } from 'react-router';
import AuthCard from '@/components/AuthCard';
import Button from '@/components/Button';
import FormAlert from '@/components/FormAlert';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import PasswordField from '@/components/PasswordField';
import TextField from '@/components/TextField';
import { REDIRECT_PARAM, ROUTES } from '@/constants/routes';
import { useLoginForm } from '@/pages/Login/hooks/useLoginForm';
import { pageTitle } from '@/utils/pageTitle';
import { getSafeRedirect, withRedirect } from '@/utils/redirect';

function Login() {
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get(REDIRECT_PARAM);
  const returnsToPage = getSafeRedirect(redirectTo) !== ROUTES.home;
  const { form, onSubmit, submitting, errorMessage } = useLoginForm();
  const { errors } = form.formState;

  return (
    <AuthCard
      showBack
      title="Entrar"
      description={
        returnsToPage
          ? 'Entre para continuar de onde parou.'
          : 'Para planejar as viagens com a turma.'
      }
    >
      <title>{pageTitle('Entrar')}</title>
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-md">
        {errorMessage && <FormAlert>{errorMessage}</FormAlert>}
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
          autoComplete="current-password"
          error={errors.password?.message}
          {...form.register('password')}
        />
        <Button type="submit" loading={submitting} className="mt-xs w-full">
          Entrar
        </Button>
      </form>
      <GoogleSignInButton />
      <p className="m-0 text-center text-on-surface-muted type-body-sm">
        Ainda não tem conta?{' '}
        <Link to={withRedirect(ROUTES.register, redirectTo)} className="text-on-surface type-label">
          Criar conta
        </Link>
      </p>
    </AuthCard>
  );
}

export default Login;
