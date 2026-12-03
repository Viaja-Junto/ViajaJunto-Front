import { Star } from 'lucide-react';
import * as m from 'motion/react-m';
import { fadeRise, staggerList } from '@/animations/presets';
import type { LatestReview } from '@/services/catalog/types';
import { cn } from '@/utils/cn';

const STARS = [1, 2, 3, 4, 5];

const DATE_FORMAT = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

interface ReviewListProps {
  reviews: LatestReview[];
}

/** Avaliações mais recentes de um lugar: quem avaliou, as estrelas, a data e o comentário. */
function ReviewList({ reviews }: ReviewListProps) {
  if (reviews.length === 0) {
    return <p className="m-0 text-on-surface-muted type-body">Ainda sem avaliações.</p>;
  }

  return (
    <m.ul
      variants={staggerList}
      initial="hidden"
      animate="visible"
      className="m-0 flex list-none flex-col divide-y divide-outline p-0"
    >
      {reviews.map((review) => (
        <m.li key={review.id} variants={fadeRise} className="flex flex-col gap-1 py-md">
          <div className="flex flex-wrap items-center gap-x-sm gap-y-1">
            <span className="type-title">{review.authorName}</span>
            <span className="sr-only">{`${review.rating} de 5 estrelas`}</span>
            <span aria-hidden className="flex">
              {STARS.map((star) => (
                <Star
                  key={star}
                  size={14}
                  strokeWidth={1.75}
                  aria-hidden
                  className={cn(
                    star <= review.rating
                      ? 'fill-on-surface text-on-surface'
                      : 'text-outline-strong'
                  )}
                />
              ))}
            </span>
            <span className="text-on-surface-muted type-body-sm">
              {DATE_FORMAT.format(new Date(review.createdAt))
                .replaceAll('.', '')
                .replaceAll(' de ', ' ')}
            </span>
          </div>
          {review.comment && <p className="m-0 text-on-surface type-body">{review.comment}</p>}
        </m.li>
      ))}
    </m.ul>
  );
}

export default ReviewList;
