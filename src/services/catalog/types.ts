type CatalogStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

/** Campos de moderação que todo destino e ponto turístico traz. */
interface ModeratedResponse {
  status: CatalogStatus;
  rejectionReason: string | null;
  createdBy: string | null;
  reviewedAt: string | null;
}

export type { CatalogStatus, ModeratedResponse };
