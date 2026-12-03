import type { z } from 'zod';
import type {
  createTripBodySchema,
  joinTripBodySchema,
  listTripsQuerySchema,
  tripPageSchema,
  tripRoleSchema,
  tripSchema,
  tripStatusSchema,
} from '@/services/trips/schemas';

type Trip = z.infer<typeof tripSchema>;
type TripStatus = z.infer<typeof tripStatusSchema>;
type TripRole = z.infer<typeof tripRoleSchema>;
type TripPage = z.infer<typeof tripPageSchema>;
type ListTripsQuery = z.infer<typeof listTripsQuerySchema>;
/** Valores do formulário (o que os inputs guardam). */
type CreateTripForm = z.input<typeof createTripBodySchema>;
/** Corpo enviado à API, já validado e transformado pelo schema. */
type CreateTripBody = z.output<typeof createTripBodySchema>;
type JoinTripForm = z.input<typeof joinTripBodySchema>;
type JoinTripBody = z.output<typeof joinTripBodySchema>;

export type {
  CreateTripBody,
  CreateTripForm,
  JoinTripBody,
  JoinTripForm,
  ListTripsQuery,
  Trip,
  TripPage,
  TripRole,
  TripStatus,
};
