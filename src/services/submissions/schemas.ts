import { z } from 'zod';
import { destinationCategorySchema } from '@/services/destinations/schemas';
import { spotCategorySchema } from '@/services/touristSpots/schemas';

/** O que dá para sugerir. */
const submissionKindSchema = z.enum(['destinations', 'tourist-spots']);

/** Texto opcional: vazio vira `undefined` (o campo não vai para a API). */
function optionalText(max: number, label: string) {
  return z
    .string()
    .trim()
    .max(max, `${label} pode ter até ${max} caracteres.`)
    .transform((value) => value || undefined);
}

/** Formulário "Sugerir destino". POST /destinations (limites do CreateDestinationDto). */
const suggestDestinationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Dê o nome do lugar, com pelo menos 2 letras.')
    .max(160, 'O nome pode ter até 160 caracteres.'),
  country: z
    .string()
    .trim()
    .min(2, 'Informe o país.')
    .max(100, 'O país pode ter até 100 caracteres.'),
  category: z
    .string()
    .transform((value) => value || undefined)
    .pipe(destinationCategorySchema.optional()),
  description: optionalText(2000, 'A descrição'),
});

/** Formulário "Sugerir ponto turístico". POST /tourist-spots (limites do CreateTouristSpotDto). */
const suggestSpotSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Dê o nome do lugar, com pelo menos 2 letras.')
    .max(160, 'O nome pode ter até 160 caracteres.'),
  destinationId: z.string().transform((value) => value || undefined),
  city: z
    .string()
    .trim()
    .min(2, 'Informe a cidade.')
    .max(100, 'A cidade pode ter até 100 caracteres.'),
  state: optionalText(100, 'O estado'),
  country: z
    .string()
    .trim()
    .min(2, 'Informe o país.')
    .max(100, 'O país pode ter até 100 caracteres.'),
  category: z
    .string()
    .transform((value) => value || undefined)
    .pipe(spotCategorySchema.optional()),
  address: optionalText(200, 'O endereço'),
  description: optionalText(2000, 'A descrição'),
});

/** PATCH /…/:id/reject */
const rejectSubmissionSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, 'Explique o motivo em pelo menos 3 letras.')
    .max(500, 'O motivo pode ter até 500 caracteres.'),
});

export {
  rejectSubmissionSchema,
  submissionKindSchema,
  suggestDestinationSchema,
  suggestSpotSchema,
};
