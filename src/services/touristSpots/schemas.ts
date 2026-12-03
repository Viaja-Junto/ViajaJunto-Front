import { z } from 'zod';
import {
  latestReviewSchema,
  moderatedSchema,
  ratingSummarySchema,
} from '@/services/catalog/schemas';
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

/** GET /tourist-spots/:id/details: o ponto com as avaliações mais recentes. */
const touristSpotDetailsSchema = touristSpotSchema.extend({
  latestReviews: z.array(latestReviewSchema),
});

/** Query de GET /tourist-spots (busca). */
const searchSpotsQuerySchema = z.object({
  q: z.string().optional(),
  category: spotCategorySchema.optional(),
  sort: z.enum(['rating', 'name', 'newest']).optional(),
  limit: z.number().int().min(1).max(100).optional(),
});

export {
  searchSpotsQuerySchema,
  spotCategorySchema,
  touristSpotDetailsSchema,
  touristSpotListSchema,
  touristSpotPageSchema,
  touristSpotSchema,
};
