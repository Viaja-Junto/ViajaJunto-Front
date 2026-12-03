import type { z } from 'zod';
import type {
  catalogStatusSchema,
  moderatedSchema,
  topQuerySchema,
} from '@/services/catalog/schemas';

type CatalogStatus = z.infer<typeof catalogStatusSchema>;
type ModeratedResponse = z.infer<typeof moderatedSchema>;
type TopQuery = z.infer<typeof topQuerySchema>;

export type { CatalogStatus, ModeratedResponse, TopQuery };
