import { useSearchParams } from 'react-router';
import AuthCard from '@/components/AuthCard';
import GoogleSignInButton from '@/components/GoogleSignInButton';
import OrDivider from '@/components/OrDivider';
import { env } from '@/constants/env';
import { REDIRECT_PARAM, ROUTES } from '@/constants/routes';
import DevTokenForm from '@/pages/Login/components/DevTokenForm';
import { pageTitle } from '@/utils/pageTitle';
import { getSafeRedirect } from '@/utils/redirect';

/**
 * Entrar. O back dos colegas (viaja-junto.server) só tem login com Google, sem senha. Sem as
 * credenciais do Google, entra-se com um token de desenvolvimento gerado no back.
 */
function Login() {
  const [searchParams] = useSearchParams();
  const returnsToPage = getSafeRedirect(searchParams.get(REDIRECT_PARAM)) !== ROUTES.home;
  const nothingEnabled = !env.VITE_GOOGLE_AUTH_ENABLED && !env.VITE_DEV_TOKEN_LOGIN;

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
      <GoogleSignInButton />
      {env.VITE_GOOGLE_AUTH_ENABLED && env.VITE_DEV_TOKEN_LOGIN && <OrDivider />}
      {env.VITE_DEV_TOKEN_LOGIN && <DevTokenForm />}
      {nothingEnabled && (
        <p className="m-0 text-on-surface-muted type-body">
          O login com Google ainda não está ligado neste ambiente.
        </p>
      )}
    </AuthCard>
  );
}

export default Login;
