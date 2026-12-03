import { z } from 'zod';
import { api } from '@/services/api';
import { tripMemberPageSchema, tripMemberSchema } from '@/services/tripMembers/schemas';
import type { UpdateTripMemberBody } from '@/services/tripMembers/types';

/** O máximo por página da API. Um grupo de viagem não chega perto disso. */
const MEMBERS_LIMIT = 100;

/** Convidados da viagem (o criador não vem: ele é o `createdBy` da viagem). */
function listTripMembers(tripId: string, signal?: AbortSignal) {
  return api.get('/trip-members', {
    schema: tripMemberPageSchema,
    params: { tripId, limit: MEMBERS_LIMIT },
    signal,
  });
}

function updateTripMember(id: string, body: UpdateTripMemberBody) {
  return api.patch(`/trip-members/${encodeURIComponent(id)}`, { schema: tripMemberSchema, body });
}

function removeTripMember(id: string) {
  return api.delete(`/trip-members/${encodeURIComponent(id)}`, { schema: z.undefined() });
}

export { listTripMembers, removeTripMember, updateTripMember };
