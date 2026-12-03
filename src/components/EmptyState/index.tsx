import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface EmptyStateProps {
  message: string;
  action?: ReactNode;
  className?: string;
}

/** Estado vazio do DS: frase útil num bloco cinza, com a ação principal quando houver. */
function EmptyState({ message, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-start gap-md rounded-lg bg-surface-sunken p-lg text-on-surface-muted type-body',
        className
      )}
    >
      <p className="m-0">{message}</p>
      {action}
    </div>
  );
}

export default EmptyState;
