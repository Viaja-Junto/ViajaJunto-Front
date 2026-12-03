import { z } from 'zod';
import { paginatedSchema } from '@/services/pagination/schemas';
import { spotCategorySchema } from '@/services/touristSpots/schemas';

/** `EQUAL`: dividido igual entre as pessoas; `EXACT`: cada uma com um valor. */
const splitTypeSchema = z.enum(['EQUAL', 'EXACT']);

const expenseShareSchema = z.object({ userId: z.string(), amount: z.number() });

/** GET/POST /trip-expenses */
const tripExpenseSchema = z.object({
  id: z.string(),
  tripId: z.string(),
  payerId: z.string(),
  amount: z.number(),
  description: z.string(),
  category: spotCategorySchema.nullable(),
  spentOn: z.iso.datetime().nullable(),
  splitType: splitTypeSchema,
  shares: z.array(expenseShareSchema),
  createdBy: z.string(),
  createdAt: z.iso.datetime(),
});

const tripExpensePageSchema = paginatedSchema(tripExpenseSchema);

/** GET /trips/:id/expenses/balance: saldo de cada um e quem paga quem (calculados pela API). */
const expenseBalanceSchema = z.object({
  currency: z.string(),
  total: z.number(),
  balances: z.array(
    z.object({
      userId: z.string(),
      name: z.string(),
      paid: z.number(),
      owed: z.number(),
      net: z.number(),
    })
  ),
  settlements: z.array(
    z.object({
      from: z.string(),
      fromName: z.string(),
      to: z.string(),
      toName: z.string(),
      amount: z.number(),
    })
  ),
});

/** POST /trip-expenses (aqui, só a divisão igual). */
const createTripExpenseBodySchema = z.object({
  tripId: z.string(),
  payerId: z.string(),
  amount: z.number().positive(),
  description: z.string(),
  category: spotCategorySchema.optional(),
  spentOn: z.iso.date().optional(),
  splitType: z.literal('EQUAL'),
  participantIds: z.array(z.string()).min(1),
});

/**
 * PATCH /trip-expenses/:id. Sem `tripId`; o resto é igual ao POST. A API ignora `null` na categoria
 * e no dia: depois de escolhidos, só trocam por outro valor.
 */
const updateTripExpenseBodySchema = createTripExpenseBodySchema.omit({ tripId: true });

const DESCRIPTION_MAX = 200;
const AMOUNT_PATTERN = /^\d{1,10}([.,]\d{1,2})?$/;

/** Formulário "Adicionar despesa". */
const addExpenseFormSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, 'Diga para que foi, como "Jantar" ou "Hotel".')
    .max(DESCRIPTION_MAX, `A descrição pode ter até ${DESCRIPTION_MAX} caracteres.`),
  amount: z
    .string()
    .trim()
    .min(1, 'Informe o valor.')
    .regex(AMOUNT_PATTERN, 'Use só números, como 120 ou 120,50.')
    .refine((value) => Number(value.replace(',', '.')) > 0, 'O valor precisa ser maior que zero.'),
  payerId: z.string().min(1, 'Escolha quem pagou.'),
  spentOn: z.string(),
  category: z.string(),
  participantIds: z.array(z.string()).min(1, 'Escolha pelo menos uma pessoa para dividir.'),
});

export {
  addExpenseFormSchema,
  createTripExpenseBodySchema,
  expenseBalanceSchema,
  splitTypeSchema,
  tripExpensePageSchema,
  tripExpenseSchema,
  updateTripExpenseBodySchema,
};
