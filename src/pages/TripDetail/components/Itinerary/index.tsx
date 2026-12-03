import { useState } from 'react';
import { Plus } from 'lucide-react';
import * as m from 'motion/react-m';
import { fade, fadeRise, staggerList } from '@/animations/presets';
import Button from '@/components/Button';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import AddStopDialog from '@/pages/TripDetail/components/AddStopDialog';
import JourneyMarker from '@/pages/TripDetail/components/JourneyMarker';
import RemoveStopDialog from '@/pages/TripDetail/components/RemoveStopDialog';
import StopCard from '@/pages/TripDetail/components/StopCard';
import StopCardSkeleton from '@/pages/TripDetail/components/StopCardSkeleton';
import { useItinerary } from '@/pages/TripDetail/hooks/useItinerary';
import type { Trip } from '@/services/trips/types';
import type { ItineraryStop } from '@/utils/itinerary';
import { canEditItinerary } from '@/utils/tripPermissions';

const LIST_CLASSES = 'm-0 flex list-none flex-col p-0';
const ITEM_CLASSES = 'flex gap-md';
const SKELETON_STOPS = 2;

function segmentTo(item: ItineraryStop | undefined) {
  if (!item) {
    return null;
  }

  return item.undated ? 'dashed' : 'solid';
}

/** Paradas carregando: os cartões no lugar, com a coluna da linha vazia. */
function ItinerarySkeleton() {
  return (
    <ul className={LIST_CLASSES} aria-busy="true" aria-label="Carregando roteiro">
      {Array.from({ length: SKELETON_STOPS }, (_, index) => (
        <li key={index} className={`${ITEM_CLASSES} pb-md`}>
          <div className="w-3 shrink-0" />
          <StopCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

interface ItineraryHeadingProps {
  onAdd?: () => void;
}

function ItineraryHeading({ onAdd }: ItineraryHeadingProps) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-md">
      <h2 id="roteiro" className="m-0 type-headline-md">
        Roteiro
      </h2>
      {onAdd && (
        <Button variant="soft" onClick={onAdd}>
          <Plus size={18} strokeWidth={1.75} aria-hidden />
          Nova parada
        </Button>
      )}
    </div>
  );
}

interface ItineraryProps {
  trip: Trip;
}

/** Roteiro da viagem: a linha da jornada com uma parada por cartão, na ordem da API. */
function Itinerary({ trip }: ItineraryProps) {
  const query = useItinerary(trip.id);
  const [animateEntrance] = useState(query.isPending);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<ItineraryStop | null>(null);
  const canEdit = canEditItinerary(trip.role);
  const openAdd = canEdit ? () => setAdding(true) : undefined;

  function renderContent() {
    if (query.isPending) {
      return <ItinerarySkeleton />;
    }

    if (query.isError) {
      return <ErrorState error={query.error} onRetry={query.refetch} retrying={query.isFetching} />;
    }

    if (query.itinerary.length === 0) {
      return (
        <EmptyState
          message={
            canEdit
              ? 'O roteiro ainda está vazio. Adicione a primeira cidade da viagem.'
              : 'O roteiro ainda está vazio.'
          }
          action={openAdd && <Button onClick={openAdd}>Adicionar parada</Button>}
        />
      );
    }

    return (
      <m.ol className={LIST_CLASSES} variants={staggerList}>
        {query.itinerary.map((item, index) => (
          <m.li key={item.stop.id} variants={fadeRise} className={ITEM_CLASSES}>
            <JourneyMarker
              incoming={index === 0 ? null : segmentTo(item)}
              outgoing={segmentTo(query.itinerary[index + 1])}
              origin={index === 0}
              undated={item.undated}
            />
            <div className="flex min-w-0 flex-1 pb-md">
              <StopCard item={item} onRemove={canEdit ? () => setRemoving(item) : undefined} />
            </div>
          </m.li>
        ))}
      </m.ol>
    );
  }

  return (
    <section aria-labelledby="roteiro" className="flex flex-col gap-md">
      <ItineraryHeading onAdd={openAdd} />
      <m.div
        key={query.isPending ? 'loading' : 'ready'}
        variants={fade}
        initial={animateEntrance && !query.isPending ? 'hidden' : false}
        animate="visible"
      >
        {renderContent()}
      </m.div>
      {canEdit && (
        <AddStopDialog
          open={adding}
          onClose={() => setAdding(false)}
          trip={trip}
          stops={query.stops}
        />
      )}
      {canEdit && (
        <RemoveStopDialog tripId={trip.id} item={removing} onClose={() => setRemoving(null)} />
      )}
    </section>
  );
}

/** Roteiro enquanto a própria viagem carrega (o papel, que decide os botões, ainda não chegou). */
function ItineraryLoading() {
  return (
    <section aria-labelledby="roteiro" className="flex flex-col gap-md">
      <ItineraryHeading />
      <ItinerarySkeleton />
    </section>
  );
}

export { ItineraryLoading };
export default Itinerary;
