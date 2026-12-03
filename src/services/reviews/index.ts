import { z } from 'zod';
import { api } from '@/services/api';
import {
  destinationReviewPageSchema,
  destinationReviewSchema,
  spotReviewPageSchema,
  spotReviewSchema,
} from '@/services/reviews/schemas';
import type {
  CreateDestinationReviewBody,
  CreateSpotReviewBody,
  ReviewBody,
  SpotReviewBody,
} from '@/services/reviews/types';

/** O máximo por página da API. */
const REVIEWS_LIMIT = 100;

/** A avaliação de uma pessoa num ponto (no máximo uma, pela regra da API). */
function getUserSpotReview(touristSpotId: string, userId: string, signal?: AbortSignal) {
  return api.get('/reviews', {
    schema: spotReviewPageSchema,
    params: { touristSpotId, userId, limit: 1 },
    signal,
  });
}

function createSpotReview(body: CreateSpotReviewBody) {
  return api.post('/reviews', { schema: spotReviewSchema, body });
}

function updateSpotReview(id: string, body: SpotReviewBody) {
  return api.patch(`/reviews/${encodeURIComponent(id)}`, { schema: spotReviewSchema, body });
}

function deleteSpotReview(id: string) {
  return api.delete(`/reviews/${encodeURIComponent(id)}`, { schema: z.undefined() });
}

/** Avaliações de um destino. A API não filtra por pessoa: quem chama procura a sua. */
function listDestinationReviews(destinationId: string, signal?: AbortSignal) {
  return api.get('/destination-reviews', {
    schema: destinationReviewPageSchema,
    params: { destinationId, limit: REVIEWS_LIMIT },
    signal,
  });
}

function createDestinationReview(body: CreateDestinationReviewBody) {
  return api.post('/destination-reviews', { schema: destinationReviewSchema, body });
}

function updateDestinationReview(id: string, body: ReviewBody) {
  return api.patch(`/destination-reviews/${encodeURIComponent(id)}`, {
    schema: destinationReviewSchema,
    body,
  });
}

function deleteDestinationReview(id: string) {
  return api.delete(`/destination-reviews/${encodeURIComponent(id)}`, { schema: z.undefined() });
}

export {
  createDestinationReview,
  createSpotReview,
  deleteDestinationReview,
  deleteSpotReview,
  getUserSpotReview,
  listDestinationReviews,
  updateDestinationReview,
  updateSpotReview,
};
