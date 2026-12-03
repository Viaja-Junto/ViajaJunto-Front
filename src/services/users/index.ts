import { api } from '@/services/api';
import { currentUserSchema } from '@/services/auth/schemas';

/** Uma conta (nome e e-mail), para mostrar quem está na viagem. Mesmo contrato do `/auth/me`. */
function getUser(id: string, signal?: AbortSignal) {
  return api.get(`/users/${encodeURIComponent(id)}`, { schema: currentUserSchema, signal });
}

export { getUser };
