import type { ReactNode } from 'react';
import PlacePhoto from '@/components/PlacePhoto';
import type { CatalogStatus } from '@/services/catalog/types';
import { cn } from '@/utils/cn';

const STATUS: Record<CatalogStatus, { label: string; className: string }> = {
  PENDING: { label: 'Em análise', className: 'bg-secondary-container text-on-secondary-container' },
  APPROVED: { label: 'Publicada', className: 'bg-positive-container text-positive' },
  REJECTED: { label: 'Recusada', className: 'bg-error-container text-error' },
};

interface SubmissionRowProps {
  name: string;
  photoUrl: string | null;
  /** "Cidade, Brasil", "Parque, Gramado, RS". */
  meta: string;
  description: string | null;
  status: CatalogStatus;
  rejectionReason: string | null;
  /** Ações à direita (apagar, aprovar, recusar). */
  actions?: ReactNode;
}

/** Lugar sugerido: foto, nome, fatos, o status e, se recusado, o motivo. */
function SubmissionRow({
  name,
  photoUrl,
  meta,
  description,
  status,
  rejectionReason,
  actions,
}: SubmissionRowProps) {
  return (
    <article className="flex flex-col gap-md rounded-lg bg-surface-raised p-md sm:flex-row sm:items-start">
      <PlacePhoto src={photoUrl} alt="" className="size-20 shrink-0 rounded-md" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-sm">
          <h3 className="m-0 type-title">{name}</h3>
          <span
            className={cn(
              'inline-flex h-6 items-center rounded-full px-2.5 type-label-sm',
              STATUS[status].className
            )}
          >
            {STATUS[status].label}
          </span>
        </div>
        <p className="m-0 text-on-surface-muted type-body-sm">{meta}</p>
        {description && <p className="m-0 text-on-surface type-body-sm">{description}</p>}
        {status === 'REJECTED' && rejectionReason && (
          <p className="m-0 text-error type-body-sm">{`Motivo: ${rejectionReason}`}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-sm">{actions}</div>}
    </article>
  );
}

export default SubmissionRow;
