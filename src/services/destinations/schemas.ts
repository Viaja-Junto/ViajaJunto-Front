import { z } from 'zod';
import { moderatedSchema, ratingSummarySchema } from '@/services/catalog/schemas';
import { paginatedSchema } from '@/services/pagination/schemas';

const destinationCategorySchema = z.enum(['CITY', 'BEACH', 'NATURE', 'CULTURAL']);

/** GET /destinations, /destinations/top, /destinations/:id */
const destinationSchema = z.object({
  ...moderatedSchema.shape,
  ...ratingSummarySchema.shape,
  id: z.string(),
  name: z.string(),
  country: z.string(),
  countryCode: z.string().nullable(),
  category: destinationCategorySchema.nullable(),
  description: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  photoUrl: z.url().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

const destinationListSchema = z.array(destinationSchema);

const destinationPageSchema = paginatedSchema(destinationSchema);

/** Query de GET /destinations (só os publicados, em ordem alfabética). */
const searchDestinationsQuerySchema = z.object({
  q: z.string().optional(),
  category: destinationCategorySchema.optional(),
  limit: z.number().int().min(1).max(100).optional(),
});

export {
  destinationCategorySchema,
  destinationListSchema,
  destinationPageSchema,
  destinationSchema,
  searchDestinationsQuerySchema,
};
