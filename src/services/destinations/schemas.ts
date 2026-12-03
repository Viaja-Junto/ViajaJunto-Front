import { z } from 'zod';
import { moderatedSchema, ratingSummarySchema } from '@/services/catalog/schemas';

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

export { destinationCategorySchema, destinationListSchema, destinationSchema };
