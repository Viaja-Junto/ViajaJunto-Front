import { useState } from 'react';
import { Link } from 'react-router';
import * as m from 'motion/react-m';
import { fadeRise, staggerList } from '@/animations/presets';
import Button from '@/components/Button';
import { buttonClasses } from '@/components/Button/styles';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import { ROUTES } from '@/constants/routes';
import TripRow from '@/pages/Trips/components/TripRow';
import TripRowSkeleton from '@/pages/Trips/components/TripRowSkeleton';
import { useTrips } from '@/services/trips/queries';
import type { TripStatus } from '@/services/trips/types';
import { STATUS_FILTER_LABELS } from '@/utils/tripLabels';

const LIST_CLASSES = 'm-0 flex list-none flex-col divide-y divide-outline p-0';
const SKELETON_ROWS = 3;

interface TripListProps {
  status: TripStatus | undefined;
  onCreate: () => void;
}

function TripList({ status, onCreate }: TripListProps) {
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    isFetching,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useTrips(status);
  // Só anima a entrada se a lista passou pelo carregamento; vinda do cache, aparece direto.
  const [animateEntrance] = useState(isPending);

  if (isPending) {
    return (
      <ul className={LIST_CLASSES} aria-busy="true" aria-label="Carregando viagens">
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <li key={index}>
            <TripRowSkeleton />
          </li>
        ))}
      </ul>
    );
  }

  if (isError) {
    return <ErrorState error={error} onRetry={() => refetch()} retrying={isFetching} />;
  }

  if (data.trips.length === 0) {
    return status ? (
      <EmptyState
        message={`Nenhuma viagem em "${STATUS_FILTER_LABELS[status]}".`}
        action={
          <Link to={ROUTES.trips} className={buttonClasses('soft')}>
            Ver todas
          </Link>
        }
      />
    ) : (
      <EmptyState
        message="Você ainda não tem viagens. Crie a primeira e chame a turma para planejar junto."
        action={<Button onClick={onCreate}>Nova viagem</Button>}
      />
    );
  }

  return (
    <div className="flex flex-col items-start gap-lg">
      <m.ul
        className={`${LIST_CLASSES} w-full`}
        variants={staggerList}
        initial={animateEntrance ? 'hidden' : false}
        animate="visible"
      >
        {data.trips.map((trip) => (
          <m.li key={trip.id} variants={fadeRise}>
            <TripRow trip={trip} />
          </m.li>
        ))}
      </m.ul>
      {hasNextPage && (
        <Button variant="soft" loading={isFetchingNextPage} onClick={() => fetchNextPage()}>
          Mostrar mais
        </Button>
      )}
    </div>
  );
}

export default TripList;
