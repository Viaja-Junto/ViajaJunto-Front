import Skeleton from '@/components/Skeleton';
import SkeletonText from '@/components/SkeletonText';
import { PILL_CLASSES } from '@/components/TripStatusPill';
import { TRIP_HEADER_CLASSES } from '@/pages/TripDetail/components/TripHeader/styles';
import { cn } from '@/utils/cn';

/** Topo da viagem carregando, com as mesmas medidas do TripHeader. */
function TripHeaderSkeleton() {
  return (
    <div className={TRIP_HEADER_CLASSES.root}>
      <SkeletonText typography="type-headline-lg" className="w-64 max-w-full" />
      <div className={TRIP_HEADER_CLASSES.pills}>
        <Skeleton className={cn(PILL_CLASSES, 'w-36')} />
        <Skeleton className={cn(PILL_CLASSES, 'w-40')} />
      </div>
    </div>
  );
}

export default TripHeaderSkeleton;
