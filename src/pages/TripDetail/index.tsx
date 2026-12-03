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
import TripHero from '@/pages/TripDetail/components/TripHero';
import TripHeaderSkeleton from '@/pages/TripDetail/components/TripHeaderSkeleton';
import TripPeople from '@/pages/TripDetail/components/TripPeople';
import TripTabs from '@/pages/TripDetail/components/TripTabs';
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
      {trip.isPending ? (
        <TripHeaderSkeleton />
      ) : (
        <m.div variants={fade} initial="hidden" animate="visible">
          <title>{pageTitle(trip.data.name)}</title>
          <TripHeader trip={trip.data} />
        </m.div>
      )}
      {/* O roteiro é buscado junto com a viagem: a galeria não espera por ela. */}
      <TripHero tripId={tripId} />
      <div className="flex flex-col">
        <TripTabs />
        {/* Conteúdo e lateral (DS): o roteiro e "Quem vai", que desce para baixo no celular. */}
        <div className="grid items-start gap-2xl lg:grid-cols-[minmax(0,1fr)_22.5rem] lg:gap-xl">
          {trip.isPending ? <ItineraryLoading /> : <Itinerary trip={trip.data} />}
          {!trip.isPending && (
            <aside className="lg:sticky lg:top-37">
              <TripPeople trip={trip.data} />
            </aside>
          )}
        </div>
      </div>
    </>
  );
}

/** Página da viagem (DS): voltar, nome e fatos, galeria com a jornada, abas e o roteiro. */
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
      <TripDetailContent key={tripId} tripId={tripId} />
    </Container>
  );
}

export default TripDetail;
