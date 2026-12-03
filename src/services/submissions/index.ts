import { z } from 'zod';
import { api } from '@/services/api';
import { destinationPageSchema, destinationSchema } from '@/services/destinations/schemas';
import type {
  SubmissionKind,
  SuggestDestinationBody,
  SuggestSpotBody,
} from '@/services/submissions/types';
import { touristSpotPageSchema, touristSpotSchema } from '@/services/touristSpots/schemas';

/** O máximo por página da API. */
const LIST_LIMIT = 100;
/** Upload de foto pode passar dos 15s padrão em conexão lenta. */
const UPLOAD_TIMEOUT_MS = 60_000;

function createDestination(body: SuggestDestinationBody) {
  return api.post('/destinations', { schema: destinationSchema, body });
}

function createTouristSpot(body: SuggestSpotBody) {
  return api.post('/tourist-spots', { schema: touristSpotSchema, body });
}

/** Foto do lugar (JPEG, PNG ou WebP, até 5 MB). */
function uploadPlacePhoto(kind: SubmissionKind, id: string, file: File) {
  const form = new FormData();
  form.append('file', file);
  return api.put(`/${kind}/${encodeURIComponent(id)}/photo`, {
    schema: z.unknown(),
    body: form,
    timeoutMs: UPLOAD_TIMEOUT_MS,
  });
}

const MINE = { params: { limit: LIST_LIMIT } };
const PENDING = { params: { status: 'PENDING', limit: LIST_LIMIT } };

/** Destinos sugeridos por quem está logado, com o status e o motivo da recusa. */
function listMyDestinations(signal?: AbortSignal) {
  return api.get('/destinations/mine', { schema: destinationPageSchema, ...MINE, signal });
}

function listMySpots(signal?: AbortSignal) {
  return api.get('/tourist-spots/mine', { schema: touristSpotPageSchema, ...MINE, signal });
}

/** Fila da moderação (só admin): o que espera aprovação. */
function listPendingDestinations(signal?: AbortSignal) {
  return api.get('/destinations/moderation', { schema: destinationPageSchema, ...PENDING, signal });
}

function listPendingSpots(signal?: AbortSignal) {
  return api.get('/tourist-spots/moderation', {
    schema: touristSpotPageSchema,
    ...PENDING,
    signal,
  });
}

function approveSubmission(kind: SubmissionKind, id: string) {
  return api.patch(`/${kind}/${encodeURIComponent(id)}/approve`, { schema: z.unknown() });
}

function rejectSubmission(kind: SubmissionKind, id: string, reason: string) {
  return api.patch(`/${kind}/${encodeURIComponent(id)}/reject`, {
    schema: z.unknown(),
    body: { reason },
  });
}

/** Apaga a própria sugestão (pendente ou recusada). */
function deleteSubmission(kind: SubmissionKind, id: string) {
  return api.delete(`/${kind}/${encodeURIComponent(id)}`, { schema: z.undefined() });
}

export {
  approveSubmission,
  createDestination,
  createTouristSpot,
  deleteSubmission,
  listMyDestinations,
  listMySpots,
  listPendingDestinations,
  listPendingSpots,
  rejectSubmission,
  uploadPlacePhoto,
};
