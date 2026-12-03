import { cn } from '@/utils/cn';

interface SkeletonProps {
  className?: string;
}

/** Bloco de carregamento do DS: surface-sunken com a forma final do conteúdo. */
function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden
      className={cn('animate-pulse bg-surface-sunken motion-reduce:animate-none', className)}
    />
  );
}

export default Skeleton;
