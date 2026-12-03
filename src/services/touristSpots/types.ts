import type { z } from 'zod';
import type { spotCategorySchema, touristSpotSchema } from '@/services/touristSpots/schemas';

type SpotCategory = z.infer<typeof spotCategorySchema>;
type TouristSpot = z.infer<typeof touristSpotSchema>;

export type { SpotCategory, TouristSpot };
