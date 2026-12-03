import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import Skeleton from '@/components/Skeleton';
import DestinationCard from '@/pages/Home/components/DestinationCard';
import SectionHeader from '@/pages/Home/components/SectionHeader';
import { TOP_DESTINATIONS_LIMIT } from '@/pages/Home/constants';
import { useTopDestinations } from '@/services/destinations/queries';

/** No celular vira um carrossel com rolagem lateral; a partir do tablet, grade. */
const LIST_CLASSES =
  '-mx-margin-mobile flex snap-x snap-mandatory gap-md overflow-x-auto px-margin-mobile pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-gutter sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3';
const ITEM_CLASSES = 'w-[78%] shrink-0 snap-start sm:w-auto';

function TopDestinations() {
  const { data, isPending, isError, isFetching, error, refetch } = useTopDestinations({
    limit: TOP_DESTINATIONS_LIMIT,
  });

  function renderContent() {
    if (isPending) {
      return (
        <ul className={LIST_CLASSES} aria-busy="true" aria-label="Carregando destinos">
          {Array.from({ length: TOP_DESTINATIONS_LIMIT }, (_, index) => (
            <li key={index} className={ITEM_CLASSES}>
              <Skeleton className="aspect-[4/3] rounded-lg" />
              <Skeleton className="mt-3 h-4 w-2/3 rounded-full" />
              <Skeleton className="mt-2 h-3 w-1/3 rounded-full" />
            </li>
          ))}
        </ul>
      );
    }

    if (isError) {
      return <ErrorState error={error} onRetry={() => refetch()} retrying={isFetching} />;
    }

    if (data.length === 0) {
      return (
        <EmptyState message="Nenhum destino avaliado ainda. Quando um grupo concluir uma viagem e avaliar o lugar, ele aparece aqui." />
      );
    }

    return (
      <ul className={LIST_CLASSES}>
        {data.map((destination) => (
          <li key={destination.id} className={ITEM_CLASSES}>
            <DestinationCard destination={destination} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section aria-labelledby="top-destinations-title">
      <SectionHeader
        id="top-destinations-title"
        title="Destinos mais bem avaliados"
        description="Cidades e regiões que os grupos aprovaram depois de viajar."
      />
      {renderContent()}
    </section>
  );
}

export default TopDestinations;
