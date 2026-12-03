import { Link, useParams } from 'react-router';
import { ChevronLeft, MapPin } from 'lucide-react';
import { buttonClasses } from '@/components/Button/styles';
import Container from '@/components/Container';
import EmptyState from '@/components/EmptyState';
import FavoriteButton from '@/components/FavoriteButton';
import ErrorState from '@/components/ErrorState';
import PlaceHeader, { PlaceHeaderSkeleton } from '@/components/PlaceHeader';
import ReviewList from '@/components/ReviewList';
import { SPOT_CATEGORY_LABEL } from '@/constants/categories';
import { destinationPath, ROUTES } from '@/constants/routes';
import { ApiError } from '@/services/api';
import { useTouristSpotDetails } from '@/services/touristSpots/queries';
import { joinMeta } from '@/utils/format';
import { pageTitle } from '@/utils/pageTitle';

function isNotFound(error: unknown) {
  return error instanceof ApiError && error.status === 404;
}

interface SpotContentProps {
  spotId: string;
}

function SpotContent({ spotId }: SpotContentProps) {
  const query = useTouristSpotDetails(spotId);

  if (query.isPending) {
    return <PlaceHeaderSkeleton />;
  }

  if (query.isError) {
    return isNotFound(query.error) ? (
      <EmptyState
        message="Não encontramos esse ponto turístico. Ele pode ter sido removido."
        action={
          <Link to={ROUTES.home} className={buttonClasses('soft')}>
            Ver pontos turísticos
          </Link>
        }
      />
    ) : (
      <ErrorState error={query.error} onRetry={() => query.refetch()} retrying={query.isFetching} />
    );
  }

  const spot = query.data;

  return (
    <>
      <title>{pageTitle(spot.name)}</title>
      <PlaceHeader
        name={spot.name}
        photoUrl={spot.photoUrl}
        meta={joinMeta(SPOT_CATEGORY_LABEL[spot.category], spot.city, spot.state, spot.country)}
        averageRating={spot.averageRating}
        reviewCount={spot.reviewCount}
        description={spot.description}
        action={
          <FavoriteButton
            kind="tourist-spots"
            id={spot.id}
            name={spot.name}
            className="mt-sm shrink-0 bg-surface-raised"
          />
        }
      >
        {spot.address && (
          <p className="m-0 flex items-center gap-xs text-on-surface-muted type-body-sm">
            <MapPin size={16} strokeWidth={1.75} aria-hidden />
            {spot.address}
          </p>
        )}
        {spot.destinationId && (
          <Link
            to={destinationPath(spot.destinationId)}
            className={buttonClasses('soft', 'mt-sm self-start')}
          >
            {`Ver o destino ${spot.city}`}
          </Link>
        )}
      </PlaceHeader>
      <section aria-labelledby="avaliacoes" className="flex max-w-[44rem] flex-col gap-sm">
        <h2 id="avaliacoes" className="m-0 type-headline-md">
          Avaliações recentes
        </h2>
        <ReviewList reviews={spot.latestReviews} />
      </section>
    </>
  );
}

/** Página do ponto turístico (pública): foto, fatos, endereço, nota, destino e avaliações. */
function SpotDetail() {
  const { spotId = '' } = useParams();

  return (
    <Container className="flex flex-col gap-2xl pt-md pb-3xl">
      <title>{pageTitle('Ponto turístico')}</title>
      <Link
        to={ROUTES.home}
        draggable={false}
        className="-mb-xl -ml-1 inline-flex h-11 items-center gap-1 self-start rounded-full pr-2 text-on-surface-muted no-underline type-label hover:text-on-surface"
      >
        <ChevronLeft size={20} strokeWidth={1.75} aria-hidden />
        Descobrir
      </Link>
      <SpotContent key={spotId} spotId={spotId} />
    </Container>
  );
}

export default SpotDetail;
