import PlacePhoto from '@/components/PlacePhoto';
import Rating from '@/components/Rating';
import { SPOT_CATEGORY_LABEL } from '@/constants/categories';
import type { TouristSpot } from '@/services/touristSpots/types';
import { joinMeta } from '@/utils/format';

interface SpotCardProps {
  spot: TouristSpot;
}

const SpotCard = ({ spot }: SpotCardProps) => {
  const { name, category, city, state, photoUrl, averageRating, reviewCount } = spot;

  return (
    <article className="grid grid-cols-[88px_minmax(0,1fr)] items-center gap-4 rounded-lg bg-surface-raised p-4 shadow-card transition-shadow duration-(--vj-duration) ease-vj hover:shadow-hover">
      <PlacePhoto src={photoUrl} alt={`Foto de ${name}`} className="size-22 rounded-md" />
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="m-0 truncate type-title">{name}</h3>
        <p className="m-0 truncate text-on-surface-muted type-body-sm">
          {joinMeta(SPOT_CATEGORY_LABEL[category], city, state)}
        </p>
        <Rating value={averageRating} reviewCount={reviewCount} />
      </div>
    </article>
  );
};

export default SpotCard;
