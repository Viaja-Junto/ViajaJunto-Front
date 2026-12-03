import { Link } from 'react-router';
import TripStatusPill from '@/components/TripStatusPill';
import { tripPath } from '@/constants/routes';
import { TRIP_ROW_CLASSES } from '@/pages/Trips/components/TripRow/styles';
import type { Trip } from '@/services/trips/types';
import { formatDateRange } from '@/utils/date';
import { ROLE_LABELS } from '@/utils/tripLabels';

interface TripRowProps {
  trip: Trip;
}

/** Viagem na lista: nome, datas, o que o papel permite (para convidados) e o status. */
function TripRow({ trip }: TripRowProps) {
  const roleLabel = ROLE_LABELS[trip.role];
  const dates = formatDateRange(trip.startDate, trip.endDate);

  return (
    <div className={TRIP_ROW_CLASSES.root}>
      <div className={TRIP_ROW_CLASSES.content}>
        <h2 className="m-0 truncate type-title">
          {/* O link cobre a linha inteira: tocar em qualquer parte abre a viagem. */}
          <Link
            to={tripPath(trip.id)}
            draggable={false}
            className="text-inherit no-underline after:absolute after:inset-0 hover:underline"
          >
            {trip.name}
          </Link>
        </h2>
        <p className="m-0 text-on-surface-muted type-body-sm">
          {roleLabel ? `${dates}, ${roleLabel}` : dates}
        </p>
      </div>
      <TripStatusPill trip={trip} className={TRIP_ROW_CLASSES.pill} />
    </div>
  );
}

export default TripRow;
