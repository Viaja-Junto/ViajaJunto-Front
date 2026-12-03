import { Link, useLocation } from 'react-router';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { listItem } from '@/animations/presets';
import BackLink from '@/components/BackLink';
import Button from '@/components/Button';
import { buttonClasses } from '@/components/Button/styles';
import Container from '@/components/Container';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import FormAlert from '@/components/FormAlert';
import Skeleton from '@/components/Skeleton';
import SubmissionRow from '@/components/SubmissionRow';
import { DESTINATION_CATEGORY_LABEL, SPOT_CATEGORY_LABEL } from '@/constants/categories';
import { ROUTES } from '@/constants/routes';
import { useDeleteSubmission, useMyDestinations, useMySpots } from '@/services/submissions/queries';
import type { SubmissionKind } from '@/services/submissions/types';
import { joinMeta } from '@/utils/format';
import { pageTitle } from '@/utils/pageTitle';
import { toast, toastError } from '@/stores/useToastStore';

interface Item {
  id: string;
  name: string;
  photoUrl: string | null;
  meta: string;
  description: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectionReason: string | null;
}

interface SectionProps {
  id: string;
  title: string;
  kind: SubmissionKind;
  query: {
    data: Item[] | undefined;
    isPending: boolean;
    error: unknown;
    isFetching: boolean;
    refetch: () => unknown;
  };
}

function SubmissionSection({ id, title, kind, query }: SectionProps) {
  const remove = useDeleteSubmission();

  function renderContent() {
    if (query.isPending) {
      return (
        <Skeleton aria-label={`Carregando ${title.toLowerCase()}`} className="h-28 rounded-lg" />
      );
    }

    if (query.error || !query.data) {
      return (
        <ErrorState
          error={query.error}
          onRetry={() => query.refetch()}
          retrying={query.isFetching}
        />
      );
    }

    if (query.data.length === 0) {
      return <EmptyState message={`Você ainda não sugeriu ${title.toLowerCase()}.`} />;
    }

    return (
      <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
        <AnimatePresence>
          {query.data.map((item, index) => (
            <m.li
              key={item.id}
              custom={index}
              variants={listItem}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="overflow-hidden"
            >
              <SubmissionRow
                {...item}
                actions={
                  item.status !== 'APPROVED' && (
                    <Button
                      variant="ghost"
                      className="h-11 px-4 text-error"
                      loading={remove.isPending && remove.variables.id === item.id}
                      onClick={() =>
                        remove.mutate(
                          { kind, id: item.id },
                          {
                            onSuccess: () => toast('Sugestão apagada'),
                            onError: () =>
                              toastError('Não deu para apagar a sugestão. Tente de novo.'),
                          }
                        )
                      }
                    >
                      Apagar
                    </Button>
                  )
                }
              />
            </m.li>
          ))}
        </AnimatePresence>
      </ul>
    );
  }

  return (
    <section aria-labelledby={id} className="flex flex-col gap-md">
      <h2 id={id} className="m-0 type-headline-md">
        {title}
      </h2>
      {renderContent()}
    </section>
  );
}

/** Minhas sugestões: o que a pessoa sugeriu, com o status e o motivo da recusa. */
function MySubmissions() {
  const destinations = useMyDestinations();
  const spots = useMySpots();
  // Vindo de "Sugerir um lugar" com a foto recusada pelo servidor.
  const state: unknown = useLocation().state;
  const photoFailed =
    typeof state === 'object' &&
    state !== null &&
    'photoFailed' in state &&
    state.photoFailed === true;

  return (
    <Container className="flex flex-col gap-xl pt-md pb-3xl">
      <title>{pageTitle('Minhas sugestões')}</title>
      <BackLink fallback={ROUTES.home} label="Voltar" />
      <header className="flex flex-col gap-md sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-xs">
          <h1 className="m-0 type-headline-lg">Minhas sugestões</h1>
          <p className="m-0 text-on-surface-muted type-body">
            Ficam “em análise” até a moderação olhar. Recusada mostra o motivo e pode ser apagada.
          </p>
        </div>
        <Link to={ROUTES.suggest} className={buttonClasses('primary', 'self-start')}>
          Sugerir um lugar
        </Link>
      </header>
      {photoFailed && (
        <FormAlert>
          A sugestão foi enviada, mas a foto não subiu. Tente de novo mais tarde.
        </FormAlert>
      )}
      <SubmissionSection
        id="minhas-destinos"
        title="Destinos"
        kind="destinations"
        query={{
          ...destinations,
          data: destinations.data?.map((destination) => ({
            ...destination,
            meta: joinMeta(
              destination.category && DESTINATION_CATEGORY_LABEL[destination.category],
              destination.country
            ),
          })),
        }}
      />
      <SubmissionSection
        id="minhas-pontos"
        title="Pontos turísticos"
        kind="tourist-spots"
        query={{
          ...spots,
          data: spots.data?.map((spot) => ({
            ...spot,
            meta: joinMeta(SPOT_CATEGORY_LABEL[spot.category], spot.city, spot.state, spot.country),
          })),
        }}
      />
    </Container>
  );
}

export default MySubmissions;
