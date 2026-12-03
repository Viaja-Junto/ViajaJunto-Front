import PlacePhoto from '@/components/PlacePhoto';
import Rating from '@/components/Rating';
import { DESTINATION_CATEGORY_LABEL } from '@/constants/categories';
import type { Destination } from '@/services/destinations/types';

interface DestinationCardProps {
  destination: Destination;
}

const DestinationCard = ({ destination }: DestinationCardProps) => {
  const { name, country, category, photoUrl, averageRating, reviewCount } = destination;

  return (
    <article className="group flex flex-col gap-3">
      <figure className="relative m-0 aspect-[4/3] overflow-hidden rounded-lg">
        <PlacePhoto
          src={photoUrl}
          alt={`Foto de ${name}`}
          className="size-full transition-transform duration-700 ease-vj group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        {category && (
          <figcaption className="absolute top-3.5 left-3.5 rounded-full bg-primary/55 px-3 py-1.5 text-on-primary backdrop-blur-md type-label-sm">
            {DESTINATION_CATEGORY_LABEL[category]}
          </figcaption>
        )}
      </figure>
      <div className="flex items-start justify-between gap-md">
        <div className="min-w-0">
          <h3 className="m-0 truncate type-title">{name}</h3>
          <p className="m-0 text-on-surface-muted type-body-sm">{country}</p>
        </div>
        <Rating value={averageRating} reviewCount={reviewCount} className="shrink-0" />
      </div>
    </article>
  );
};

export default DestinationCard;
