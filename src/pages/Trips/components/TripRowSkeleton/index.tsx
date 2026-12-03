import Skeleton from '@/components/Skeleton';
import SkeletonText from '@/components/SkeletonText';
import { PILL_CLASSES } from '@/components/TripStatusPill';
import { TRIP_ROW_CLASSES } from '@/pages/Trips/components/TripRow/styles';
import { cn } from '@/utils/cn';

/** Mesma forma da TripRow: nome, datas e a pílula de status. */
function TripRowSkeleton() {
  return (
    <div aria-hidden className={TRIP_ROW_CLASSES.root}>
      <div className={TRIP_ROW_CLASSES.content}>
        <SkeletonText typography="type-title" className="w-48" />
        <SkeletonText typography="type-body-sm" className="w-32" />
      </div>
      <Skeleton className={cn(PILL_CLASSES, TRIP_ROW_CLASSES.pill, 'w-36')} />
    </div>
  );
}

export default TripRowSkeleton;
