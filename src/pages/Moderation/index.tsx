import { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { listItem } from '@/animations/presets';
import BackLink from '@/components/BackLink';
import Button from '@/components/Button';
import Container from '@/components/Container';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import Skeleton from '@/components/Skeleton';
import SubmissionRow from '@/components/SubmissionRow';
import { DESTINATION_CATEGORY_LABEL, SPOT_CATEGORY_LABEL } from '@/constants/categories';
import { ROUTES } from '@/constants/routes';
import RejectDialog, { type Target } from '@/pages/Moderation/components/RejectDialog';
import { useCurrentUser } from '@/services/auth/queries';
import {
  usePendingDestinations,
  usePendingSpots,
  useReviewSubmission,
} from '@/services/submissions/queries';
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

interface QueueProps {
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
  onReject: (target: Target) => void;
}

function Queue({ id, title, kind, query, onReject }: QueueProps) {
  const review = useReviewSubmission();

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
      return <EmptyState message="Nada esperando por aqui." />;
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
                  <>
                    <Button
                      loading={review.isPending && review.variables.id === item.id}
                      onClick={() =>
                        review.mutate(
                          { kind, id: item.id },
                          {
                            onSuccess: () => toast(`${item.name} publicado no Descobrir`),
                            onError: () => toastError('Não deu para aprovar. Tente de novo.'),
                          }
                        )
                      }
                    >
                      Aprovar
                    </Button>
                    <Button
                      variant="soft"
                      onClick={() => onReject({ kind, id: item.id, name: item.name })}
                    >
                      Recusar
                    </Button>
                  </>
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

function ModerationQueues() {
  const destinations = usePendingDestinations();
  const spots = usePendingSpots();
  const [rejecting, setRejecting] = useState<Target | null>(null);

  return (
    <>
      <Queue
        id="fila-destinos"
        title="Destinos"
        kind="destinations"
        onReject={setRejecting}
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
      <Queue
        id="fila-pontos"
        title="Pontos turísticos"
        kind="tourist-spots"
        onReject={setRejecting}
        query={{
          ...spots,
          data: spots.data?.map((spot) => ({
            ...spot,
            meta: joinMeta(SPOT_CATEGORY_LABEL[spot.category], spot.city, spot.state, spot.country),
          })),
        }}
      />
      <RejectDialog target={rejecting} onClose={() => setRejecting(null)} />
    </>
  );
}

/** Moderação (só admin): o que foi sugerido e espera aprovação. Aprovar publica no Descobrir. */
function Moderation() {
  const user = useCurrentUser();

  return (
    <Container className="flex flex-col gap-xl pt-md pb-3xl">
      <title>{pageTitle('Moderação')}</title>
      <BackLink fallback={ROUTES.home} label="Voltar" />
      <header className="flex flex-col gap-xs">
        <h1 className="m-0 type-headline-lg">Moderação</h1>
        <p className="m-0 text-on-surface-muted type-body">
          Sugestões esperando aprovação. Aprovar publica no Descobrir; recusar pede um motivo, que
          vai para quem sugeriu.
        </p>
      </header>
      {user.isPending && <Skeleton className="h-28 rounded-lg" />}
      {user.data && user.data.role !== 'ADMIN' && (
        <EmptyState message="Essa área é só para quem modera o catálogo." />
      )}
      {user.data?.role === 'ADMIN' && <ModerationQueues />}
    </Container>
  );
}

export default Moderation;
