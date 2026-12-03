import { useState } from 'react';
import BackLink from '@/components/BackLink';
import Container from '@/components/Container';
import { ROUTES } from '@/constants/routes';
import SuggestDestinationForm from '@/pages/Suggest/components/SuggestDestinationForm';
import SuggestSpotForm from '@/pages/Suggest/components/SuggestSpotForm';
import { cn } from '@/utils/cn';
import { pageTitle } from '@/utils/pageTitle';

type Kind = 'destination' | 'spot';

const KINDS: { value: Kind; label: string }[] = [
  { value: 'destination', label: 'Destino' },
  { value: 'spot', label: 'Ponto turístico' },
];

/** Sugerir um lugar: destino ou ponto turístico. Entra em análise até alguém da moderação aprovar. */
function Suggest() {
  const [kind, setKind] = useState<Kind>('destination');

  return (
    <Container className="flex flex-col gap-lg pt-md pb-3xl">
      <title>{pageTitle('Sugerir um lugar')}</title>
      <BackLink fallback={ROUTES.home} label="Voltar" />
      <header className="flex max-w-[36rem] flex-col gap-xs">
        <h1 className="m-0 type-headline-lg">Sugerir um lugar</h1>
        <p className="m-0 text-on-surface-muted type-body">
          Conhece um lugar que não está no Descobrir? Sugira aqui. Ele aparece para todo mundo
          depois que a moderação aprovar, e você acompanha em “Minhas sugestões”.
        </p>
      </header>
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="sr-only">O que você quer sugerir</legend>
        <div className="inline-flex gap-1 rounded-full bg-surface-sunken p-1">
          {KINDS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={kind === value}
              onClick={() => setKind(value)}
              className={cn(
                'flex h-9.5 cursor-pointer items-center rounded-full px-4 text-on-surface-muted type-label hover:text-on-surface',
                kind === value && 'bg-surface-raised text-on-surface'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      {kind === 'destination' ? <SuggestDestinationForm /> : <SuggestSpotForm />}
    </Container>
  );
}

export default Suggest;
