import { z } from 'zod';

/** GET /favorites/ids: os ids salvos, para marcar o coração nas listas. */
const favoriteIdsSchema = z.object({
  destinationIds: z.array(z.string()),
  touristSpotIds: z.array(z.string()),
});

/** O que dá para favoritar. */
const favoriteKindSchema = z.enum(['destinations', 'tourist-spots']);

export { favoriteIdsSchema, favoriteKindSchema };
