import type { z } from 'zod';
import type { destinationCategorySchema, destinationSchema } from '@/services/destinations/schemas';

type DestinationCategory = z.infer<typeof destinationCategorySchema>;
type Destination = z.infer<typeof destinationSchema>;

export type { Destination, DestinationCategory };
