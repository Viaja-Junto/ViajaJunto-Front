import type { ReactNode } from 'react';
import Container from '@/components/Container';

interface AuthCardProps {
  title: string;
  description?: string;
  children: ReactNode;
}

/** Moldura das telas de entrar, criar conta e retorno do Google. */
function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <Container className="pt-lg sm:pt-2xl">
      <section
        aria-labelledby="auth-title"
        className="mx-auto flex w-full max-w-[26rem] flex-col gap-lg rounded-lg bg-surface-raised p-lg sm:p-xl"
      >
        <header className="flex flex-col gap-xs">
          <h1 id="auth-title" className="m-0 type-headline-lg">
            {title}
          </h1>
          {description && <p className="m-0 text-on-surface-muted type-body">{description}</p>}
        </header>
        {children}
      </section>
    </Container>
  );
}

export default AuthCard;
