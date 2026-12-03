import { useState } from 'react';
import * as m from 'motion/react-m';
import { fadeRise, staggerList } from '@/animations/presets';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import SectionHeader from '@/pages/Home/components/SectionHeader';
import SpotCard from '@/pages/Home/components/SpotCard';
import SpotCardSkeleton from '@/pages/Home/components/SpotCardSkeleton';
import { TOP_SPOTS_LIMIT } from '@/pages/Home/constants';
import { useTopTouristSpots } from '@/services/touristSpots/queries';

const LIST_CLASSES = 'm-0 grid list-none gap-3.5 p-0 md:grid-cols-2';

function TopSpots() {
  const { data, isPending, isError, isFetching, error, refetch } = useTopTouristSpots({
    limit: TOP_SPOTS_LIMIT,
  });
  // Só anima a entrada se a lista passou pelo carregamento; vinda do cache, aparece direto.
  const [animateEntrance] = useState(isPending);

  function renderContent() {
    if (isPending) {
      return (
        <ul className={LIST_CLASSES} aria-busy="true" aria-label="Carregando pontos turísticos">
          {Array.from({ length: TOP_SPOTS_LIMIT }, (_, index) => (
            <li key={index}>
              <SpotCardSkeleton />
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
        <EmptyState message="Nenhum ponto turístico avaliado ainda. As avaliações da comunidade aparecem aqui." />
      );
    }

    return (
      <m.ul
        className={LIST_CLASSES}
        variants={staggerList}
        initial={animateEntrance ? 'hidden' : false}
        animate="visible"
      >
        {data.map((spot) => (
          <m.li key={spot.id} variants={fadeRise}>
            <SpotCard spot={spot} />
          </m.li>
        ))}
      </m.ul>
    );
  }

  return (
    <section aria-labelledby="top-spots-title">
      <SectionHeader
        id="top-spots-title"
        title="Pontos turísticos em destaque"
        description="Parques, museus, praias e passeios com as melhores notas da comunidade."
      />
      {renderContent()}
    </section>
  );
}

export default TopSpots;
