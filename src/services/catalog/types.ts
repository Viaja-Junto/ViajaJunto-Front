import type { z } from 'zod';
import type {
  catalogStatusSchema,
  latestReviewSchema,
  moderatedSchema,
  topQuerySchema,
} from '@/services/catalog/schemas';

type CatalogStatus = z.infer<typeof catalogStatusSchema>;
type ModeratedResponse = z.infer<typeof moderatedSchema>;
type TopQuery = z.infer<typeof topQuerySchema>;
type LatestReview = z.infer<typeof latestReviewSchema>;

export type { CatalogStatus, LatestReview, ModeratedResponse, TopQuery };
