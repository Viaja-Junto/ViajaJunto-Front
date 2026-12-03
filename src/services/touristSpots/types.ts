import type { z } from 'zod';
import type {
  spotCategorySchema,
  touristSpotDetailsSchema,
  touristSpotSchema,
} from '@/services/touristSpots/schemas';

type SpotCategory = z.infer<typeof spotCategorySchema>;
type TouristSpot = z.infer<typeof touristSpotSchema>;
type TouristSpotDetails = z.infer<typeof touristSpotDetailsSchema>;

export type { SpotCategory, TouristSpot, TouristSpotDetails };
