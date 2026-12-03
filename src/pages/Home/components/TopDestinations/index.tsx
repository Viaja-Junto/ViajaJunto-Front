import { useState } from 'react';
import * as m from 'motion/react-m';
import { fadeRise, staggerList } from '@/animations/presets';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import DestinationCard from '@/pages/Home/components/DestinationCard';
import DestinationCardSkeleton from '@/pages/Home/components/DestinationCardSkeleton';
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
  // Só anima a entrada se a lista passou pelo carregamento; vinda do cache, aparece direto.
  const [animateEntrance] = useState(isPending);

  function renderContent() {
    if (isPending) {
      return (
        <ul className={LIST_CLASSES} aria-busy="true" aria-label="Carregando destinos">
          {Array.from({ length: TOP_DESTINATIONS_LIMIT }, (_, index) => (
            <li key={index} className={ITEM_CLASSES}>
              <DestinationCardSkeleton />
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
      <m.ul
        className={LIST_CLASSES}
        variants={staggerList}
        initial={animateEntrance ? 'hidden' : false}
        animate="visible"
      >
        {data.map((destination) => (
          <m.li key={destination.id} className={ITEM_CLASSES} variants={fadeRise}>
            <DestinationCard destination={destination} />
          </m.li>
        ))}
      </m.ul>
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
