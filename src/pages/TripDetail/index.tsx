import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { ChevronLeft } from 'lucide-react';
import * as m from 'motion/react-m';
import { fade } from '@/animations/presets';
import { buttonClasses } from '@/components/Button/styles';
import Container from '@/components/Container';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import { ROUTES } from '@/constants/routes';
import Itinerary, { ItineraryLoading } from '@/pages/TripDetail/components/Itinerary';
import TripHeader from '@/pages/TripDetail/components/TripHeader';
import TripHeaderSkeleton from '@/pages/TripDetail/components/TripHeaderSkeleton';
import { ApiError } from '@/services/api';
import { useTrip } from '@/services/trips/queries';
import { pageTitle } from '@/utils/pageTitle';

function isNotFound(error: unknown) {
  return error instanceof ApiError && error.status === 404;
}

interface TripDetailContentProps {
  tripId: string;
}

function TripDetailContent({ tripId }: TripDetailContentProps) {
  const trip = useTrip(tripId);
  // Depois do skeleton, o topo aparece com fade; vindo do cache, direto.
  const [animateEntrance] = useState(trip.isPending);

  if (trip.isPending) {
    return (
      <>
        <TripHeaderSkeleton />
        <ItineraryLoading />
      </>
    );
  }

  if (trip.isError) {
    // 404: a viagem não existe, foi apagada ou a pessoa não participa dela.
    return isNotFound(trip.error) ? (
      <EmptyState
        message="Não encontramos essa viagem. Ela pode ter sido apagada, ou você não faz mais parte dela."
        action={
          <Link to={ROUTES.trips} className={buttonClasses('soft')}>
            Ver suas viagens
          </Link>
        }
      />
    ) : (
      <ErrorState error={trip.error} onRetry={() => trip.refetch()} retrying={trip.isFetching} />
    );
  }

  return (
    <>
      <title>{pageTitle(trip.data.name)}</title>
      <m.div variants={fade} initial={animateEntrance ? 'hidden' : false} animate="visible">
        <TripHeader trip={trip.data} />
      </m.div>
      <Itinerary trip={trip.data} />
    </>
  );
}

/** Página da viagem: voltar, nome e fatos, e o roteiro. */
function TripDetail() {
  const { tripId = '' } = useParams();

  return (
    <Container className="flex flex-col gap-xl pt-md pb-3xl">
      <title>{pageTitle('Viagem')}</title>
      <Link
        to={ROUTES.trips}
        draggable={false}
        className="-ml-1 inline-flex h-11 items-center gap-1 self-start rounded-full pr-2 text-on-surface-muted no-underline transition-colors duration-(--vj-duration-fast) type-label hover:text-on-surface"
      >
        <ChevronLeft size={20} strokeWidth={1.75} aria-hidden />
        Suas viagens
      </Link>
      {/* Uma coluna de leitura confortável: o cartão da parada não estica no desktop. */}
      <div className="flex w-full max-w-[48rem] flex-col gap-xl">
        <TripDetailContent key={tripId} tripId={tripId} />
      </div>
    </Container>
  );
}

export default TripDetail;
