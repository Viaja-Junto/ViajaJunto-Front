import type { z } from 'zod';
import type { favoriteIdsSchema, favoriteKindSchema } from '@/services/favorites/schemas';

type FavoriteIds = z.infer<typeof favoriteIdsSchema>;
type FavoriteKind = z.infer<typeof favoriteKindSchema>;

export type { FavoriteIds, FavoriteKind };
