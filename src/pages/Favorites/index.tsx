import type { ReactNode } from 'react';
import * as m from 'motion/react-m';
import { fadeRise, staggerList } from '@/animations/presets';
import Container from '@/components/Container';
import DestinationCard from '@/components/DestinationCard';
import DestinationCardSkeleton from '@/components/DestinationCardSkeleton';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import SpotCard from '@/components/SpotCard';
import SpotCardSkeleton from '@/components/SpotCardSkeleton';
import { useFavoriteDestinations, useFavoriteSpots } from '@/services/favorites/queries';
import { pageTitle } from '@/utils/pageTitle';

const GRID_CLASSES =
  'm-0 grid list-none grid-cols-1 gap-x-gutter gap-y-xl p-0 sm:grid-cols-2 lg:grid-cols-3';
const SPOT_GRID_CLASSES = 'm-0 grid list-none grid-cols-1 gap-md p-0 sm:grid-cols-2 lg:grid-cols-3';
const SKELETON_COUNT = 3;

interface FavoriteSectionProps<Item> {
  id: string;
  title: string;
  query: {
    data: Item[] | undefined;
    isPending: boolean;
    error: unknown;
    isFetching: boolean;
    refetch: () => unknown;
  };
  emptyMessage: string;
  gridClassName: string;
  skeleton: ReactNode;
  getKey: (item: Item) => string;
  renderItem: (item: Item) => ReactNode;
}

function FavoriteSection<Item>({
  id,
  title,
  query,
  emptyMessage,
  gridClassName,
  skeleton,
  getKey,
  renderItem,
}: FavoriteSectionProps<Item>) {
  function renderContent() {
    if (query.isPending) {
      return (
        <ul
          className={gridClassName}
          aria-busy="true"
          aria-label={`Carregando ${title.toLowerCase()}`}
        >
          {Array.from({ length: SKELETON_COUNT }, (_, index) => (
            <li key={index}>{skeleton}</li>
          ))}
        </ul>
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
      return <EmptyState message={emptyMessage} />;
    }

    return (
      <m.ul className={gridClassName} variants={staggerList} initial="hidden" animate="visible">
        {query.data.map((item) => (
          <m.li key={getKey(item)} variants={fadeRise}>
            {renderItem(item)}
          </m.li>
        ))}
      </m.ul>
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

/** Favoritos: os destinos e os pontos turísticos que a pessoa salvou pelo coração. */
function Favorites() {
  const destinations = useFavoriteDestinations();
  const spots = useFavoriteSpots();

  return (
    <Container className="flex flex-col gap-2xl pt-xl pb-3xl">
      <title>{pageTitle('Favoritos')}</title>
      <header className="flex flex-col gap-xs">
        <h1 className="m-0 type-headline-lg">Favoritos</h1>
        <p className="m-0 max-w-[40rem] text-on-surface-muted type-body">
          Os lugares que você salvou para as próximas viagens. Toque no coração de qualquer destino
          ou ponto turístico para guardar aqui.
        </p>
      </header>
      <FavoriteSection
        id="favoritos-destinos"
        title="Destinos"
        query={destinations}
        emptyMessage="Nenhum destino salvo ainda."
        gridClassName={GRID_CLASSES}
        skeleton={<DestinationCardSkeleton />}
        getKey={(destination) => destination.id}
        renderItem={(destination) => <DestinationCard destination={destination} />}
      />
      <FavoriteSection
        id="favoritos-pontos"
        title="Pontos turísticos"
        query={spots}
        emptyMessage="Nenhum ponto turístico salvo ainda."
        gridClassName={SPOT_GRID_CLASSES}
        skeleton={<SpotCardSkeleton />}
        getKey={(spot) => spot.id}
        renderItem={(spot) => <SpotCard spot={spot} />}
      />
    </Container>
  );
}

export default Favorites;
