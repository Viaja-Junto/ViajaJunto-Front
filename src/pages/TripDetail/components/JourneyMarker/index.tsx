import { cn } from '@/utils/cn';

type Segment = 'solid' | 'dashed' | null;

interface JourneyMarkerProps {
  /** Trecho que chega na parada (`null` na primeira). */
  incoming: Segment;
  /** Trecho que sai da parada (`null` na última). */
  outgoing: Segment;
  /** A origem tem o ponto preenchido. */
  origin: boolean;
  /** Parada sem data: anel cinza. */
  undated: boolean;
}

const SEGMENT_CLASSES: Record<Exclude<Segment, null>, string> = {
  solid: 'w-0.5 bg-secondary',
  dashed: 'w-0 border-l-2 border-dashed border-outline-strong',
};

function dotClasses(origin: boolean, undated: boolean) {
  if (origin) {
    return 'bg-secondary';
  }

  return undated ? 'ring-2 ring-outline-strong ring-inset' : 'ring-3 ring-secondary ring-inset';
}

/**
 * Linha da jornada do DS, na vertical: 2px laranja ligando as paradas, ponto vazado em cada uma e a
 * origem preenchida. Trecho até uma parada sem data fica tracejado cinza.
 */
function JourneyMarker({ incoming, outgoing, origin, undated }: JourneyMarkerProps) {
  return (
    <div aria-hidden className="flex w-3 shrink-0 flex-col items-center">
      <div className={cn('h-7 shrink-0', incoming && SEGMENT_CLASSES[incoming])} />
      <div className={cn('size-3 shrink-0 rounded-full', dotClasses(origin, undated))} />
      <div className={cn('flex-1', outgoing && SEGMENT_CLASSES[outgoing])} />
    </div>
  );
}

export default JourneyMarker;
export type { Segment };
