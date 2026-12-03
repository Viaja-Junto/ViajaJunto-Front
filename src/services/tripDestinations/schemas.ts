import { z } from 'zod';
import { paginatedSchema } from '@/services/pagination/schemas';
import { optionalDateField } from '@/services/trips/schemas';

/** Parada do roteiro. GET /trip-destinations, POST /trip-destinations */
const tripDestinationSchema = z.object({
  id: z.string(),
  tripId: z.string(),
  destinationId: z.string(),
  arrival: z.iso.datetime().nullable(),
  departure: z.iso.datetime().nullable(),
  description: z.string().nullable(),
  order: z.number().int().nullable(),
});

const tripDestinationPageSchema = paginatedSchema(tripDestinationSchema);

/**
 * Query de GET /trip-destinations: com `tripId`, o roteiro de uma viagem; sem ele, as paradas de
 * todas as viagens que a pessoa vê. Sempre na ordem do roteiro.
 */
const listTripDestinationsQuerySchema = z.object({
  tripId: z.string().optional(),
  page: z.number().int().positive().optional(),
  limit: z.number().int().min(1).max(100).optional(),
});

/** POST /trip-destinations. */
const createTripDestinationBodySchema = z.object({
  tripId: z.string(),
  destinationId: z.string(),
  arrival: z.iso.date().optional(),
  departure: z.iso.date().optional(),
  order: z.number().int().min(0).optional(),
});

/** Formulário "Adicionar parada": o destino e as datas. A viagem e a ordem vêm da tela. */
const addStopFormSchema = z
  .object({
    destinationId: z.string().min(1, 'Escolha um destino da lista.'),
    arrival: optionalDateField,
    departure: optionalDateField,
  })
  .refine((stop) => !stop.arrival || !stop.departure || stop.departure >= stop.arrival, {
    path: ['departure'],
    message: 'A saída não pode ser antes da chegada.',
  });

export {
  addStopFormSchema,
  createTripDestinationBodySchema,
  listTripDestinationsQuerySchema,
  tripDestinationPageSchema,
  tripDestinationSchema,
};
