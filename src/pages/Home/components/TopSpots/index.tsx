import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import Skeleton from '@/components/Skeleton';
import SectionHeader from '@/pages/Home/components/SectionHeader';
import SpotCard from '@/pages/Home/components/SpotCard';
import { TOP_SPOTS_LIMIT } from '@/pages/Home/constants';
import { useTopTouristSpots } from '@/services/touristSpots/queries';

const LIST_CLASSES = 'm-0 grid list-none gap-3.5 p-0 md:grid-cols-2';

function TopSpots() {
  const { data, isPending, isError, isFetching, error, refetch } = useTopTouristSpots({
    limit: TOP_SPOTS_LIMIT,
  });

  function renderContent() {
    if (isPending) {
      return (
        <ul className={LIST_CLASSES} aria-busy="true" aria-label="Carregando pontos turísticos">
          {Array.from({ length: TOP_SPOTS_LIMIT }, (_, index) => (
            <li
              key={index}
              className="grid grid-cols-[88px_minmax(0,1fr)] items-center gap-4 rounded-lg bg-surface-raised p-4"
            >
              <Skeleton className="size-22 rounded-md" />
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-2/3 rounded-full" />
                <Skeleton className="h-3 w-1/2 rounded-full" />
                <Skeleton className="h-3 w-1/3 rounded-full" />
              </div>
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
      <ul className={LIST_CLASSES}>
        {data.map((spot) => (
          <li key={spot.id}>
            <SpotCard spot={spot} />
          </li>
        ))}
      </ul>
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
