import { api } from '@/services/api';
import { inviteCodeSchema, tripPageSchema, tripSchema } from '@/services/trips/schemas';
import type { CreateTripBody, JoinTripBody, ListTripsQuery } from '@/services/trips/types';

/** Viagens de quem está logado (criadas e em que foi convidado), cada uma com o `role`. */
function listTrips(query: ListTripsQuery = {}, signal?: AbortSignal) {
  return api.get('/trips', { schema: tripPageSchema, params: query, signal });
}

function getTrip(tripId: string, signal?: AbortSignal) {
  return api.get(`/trips/${encodeURIComponent(tripId)}`, { schema: tripSchema, signal });
}

function createTrip(body: CreateTripBody) {
  return api.post('/trips', { schema: tripSchema, body });
}

/** Código de convite da viagem (só o dono). */
function getInviteCode(tripId: string, signal?: AbortSignal) {
  return api.get(`/trips/${encodeURIComponent(tripId)}/invite-code`, {
    schema: inviteCodeSchema,
    signal,
  });
}

/** Troca o código: o anterior para de funcionar (quem já entrou continua). */
function regenerateInviteCode(tripId: string) {
  return api.post(`/trips/${encodeURIComponent(tripId)}/invite-code/regenerate`, {
    schema: inviteCodeSchema,
  });
}

/** Entra na viagem pelo código, como "só acompanha". Devolve a viagem. */
function joinTrip(body: JoinTripBody) {
  return api.post('/trips/join', { schema: tripSchema, body });
}

export { createTrip, getInviteCode, getTrip, joinTrip, listTrips, regenerateInviteCode };
