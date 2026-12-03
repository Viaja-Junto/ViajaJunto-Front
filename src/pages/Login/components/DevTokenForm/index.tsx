import { useState, type FormEvent } from 'react';
import Button from '@/components/Button';
import FormAlert from '@/components/FormAlert';
import TextAreaField from '@/components/TextAreaField';
import { useSessionStore } from '@/stores/useSessionStore';
import { jwtExpiresIn } from '@/utils/jwt';

/**
 * Entrar com um token de desenvolvimento: o back dos colegas só tem login com Google, e sem as
 * credenciais o token sai do próprio back (`npm run auth:dev-token`). Salvar o token já entra
 * (a rota de visitante leva para a tela de volta).
 */
function DevTokenForm() {
  const signIn = useSessionStore((state) => state.signIn);
  const [token, setToken] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = token.trim();
    const expiresIn = jwtExpiresIn(value);

    if (!expiresIn) {
      setError('Esse token não é válido ou já expirou. Gere outro no back e cole aqui.');
      return;
    }

    signIn({ accessToken: value, expiresIn });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-md">
      {error && <FormAlert>{error}</FormAlert>}
      <TextAreaField
        label="Token de desenvolvimento"
        hint="No back: npm run auth:dev-token -- seu@email.com"
        rows={3}
        value={token}
        onChange={(event) => setToken(event.target.value)}
        className="[&_textarea]:font-mono [&_textarea]:type-body-sm"
      />
      <Button type="submit" className="w-full" disabled={token.trim() === ''}>
        Entrar com o token
      </Button>
    </form>
  );
}

export default DevTokenForm;
