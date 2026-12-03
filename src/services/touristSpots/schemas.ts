import { z } from 'zod';
import { moderatedSchema, ratingSummarySchema } from '@/services/catalog/schemas';
import { paginatedSchema } from '@/services/pagination/schemas';

const spotCategorySchema = z.enum([
  'NATURE',
  'BEACH',
  'PARK',
  'MUSEUM',
  'MONUMENT',
  'HISTORICAL',
  'ENTERTAINMENT',
  'OTHER',
]);

/** GET /tourist-spots, /tourist-spots/top, /tourist-spots/:id */
const touristSpotSchema = z.object({
  ...moderatedSchema.shape,
  ...ratingSummarySchema.shape,
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  category: spotCategorySchema,
  address: z.string().nullable(),
  city: z.string(),
  state: z.string().nullable(),
  country: z.string(),
  countryCode: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  photoUrl: z.url().nullable(),
  destinationId: z.string().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

const touristSpotListSchema = z.array(touristSpotSchema);

const touristSpotPageSchema = paginatedSchema(touristSpotSchema);

export { spotCategorySchema, touristSpotListSchema, touristSpotPageSchema, touristSpotSchema };
