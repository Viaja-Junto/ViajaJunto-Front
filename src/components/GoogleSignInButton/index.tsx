import { useSearchParams } from 'react-router';
import Button from '@/components/Button';
import { env } from '@/constants/env';
import { REDIRECT_PARAM } from '@/constants/routes';
import { getGoogleSignInUrl } from '@/services/auth';
import { navigateTo } from '@/utils/browser';
import { rememberRedirect } from '@/utils/redirect';

/** "Continuar com Google". Some quando o Google não está configurado (`VITE_GOOGLE_AUTH_ENABLED`). */
function GoogleSignInButton() {
  const [searchParams] = useSearchParams();

  if (!env.VITE_GOOGLE_AUTH_ENABLED) {
    return null;
  }

  function handleClick() {
    rememberRedirect(searchParams.get(REDIRECT_PARAM));
    navigateTo(getGoogleSignInUrl());
  }

  return (
    <>
      <div className="flex items-center gap-sm text-on-surface-muted type-body-sm">
        <span aria-hidden className="h-px flex-1 bg-outline" />
        ou
        <span aria-hidden className="h-px flex-1 bg-outline" />
      </div>
      <Button variant="soft" onClick={handleClick}>
        Continuar com Google
      </Button>
    </>
  );
}

export default GoogleSignInButton;
