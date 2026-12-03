import type { z } from 'zod';
import type {
  destinationCategorySchema,
  destinationSchema,
  searchDestinationsQuerySchema,
} from '@/services/destinations/schemas';

type DestinationCategory = z.infer<typeof destinationCategorySchema>;
type Destination = z.infer<typeof destinationSchema>;
type SearchDestinationsQuery = z.infer<typeof searchDestinationsQuerySchema>;

export type { Destination, DestinationCategory, SearchDestinationsQuery };
