import { z } from 'zod';
import { DEFAULT_CURRENCY } from '@/constants/currencies';
import { paginatedSchema } from '@/services/pagination/schemas';

const NAME_MIN = 2;
const NAME_MAX = 120;

const tripStatusSchema = z.enum(['PLANNING', 'CONFIRMED', 'COMPLETED']);

/** Papel de quem está logado na viagem: criador (`OWNER`) ou convidado (`EDITOR`/`VIEWER`). */
const tripRoleSchema = z.enum(['OWNER', 'EDITOR', 'VIEWER']);

/** GET /trips, POST /trips, GET /trips/:id */
const tripSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  startDate: z.iso.datetime().nullable(),
  endDate: z.iso.datetime().nullable(),
  status: tripStatusSchema,
  createdBy: z.string(),
  currency: z.string().length(3),
  role: tripRoleSchema,
  createdAt: z.iso.datetime(),
});

const tripPageSchema = paginatedSchema(tripSchema);

/** Query de GET /trips. */
const listTripsQuerySchema = z.object({
  status: tripStatusSchema.optional(),
  page: z.number().int().positive().optional(),
  limit: z.number().int().min(1).max(100).optional(),
});

/** Data do `<input type="date">` (`YYYY-MM-DD`); vazio vira "sem data". */
const optionalDateField = z
  .string()
  .transform((value) => value || undefined)
  .pipe(z.iso.date('Informe uma data válida.').optional());

/** POST /trips. Os limites são os do back (CreateTripDto). */
const createTripBodySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(NAME_MIN, `Dê um nome com pelo menos ${NAME_MIN} letras, como "Férias no Sul".`)
      .max(NAME_MAX, `O nome pode ter até ${NAME_MAX} caracteres.`),
    startDate: optionalDateField,
    endDate: optionalDateField,
    currency: z.string().length(3).default(DEFAULT_CURRENCY),
  })
  .refine((trip) => !trip.startDate || !trip.endDate || trip.endDate >= trip.startDate, {
    path: ['endDate'],
    message: 'A volta não pode ser antes da ida.',
  });

export {
  createTripBodySchema,
  optionalDateField,
  listTripsQuerySchema,
  tripPageSchema,
  tripRoleSchema,
  tripSchema,
  tripStatusSchema,
};
