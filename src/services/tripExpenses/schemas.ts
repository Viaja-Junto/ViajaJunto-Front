import { z } from 'zod';
import { paginatedSchema } from '@/services/pagination/schemas';
import { spotCategorySchema } from '@/services/touristSpots/schemas';
import { toCents } from '@/utils/money';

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

/** Campos de uma despesa que não dependem da divisão. */
const expenseFieldsSchema = z.object({
  payerId: z.string(),
  amount: z.number().positive(),
  description: z.string(),
  category: spotCategorySchema.optional(),
  spentOn: z.iso.date().optional(),
});

/**
 * Como dividir: `EQUAL` entre `participantIds`, ou `EXACT` com o valor de cada um em `shares`
 * (a soma precisa dar o `amount`).
 */
const expenseSplitSchema = z.discriminatedUnion('splitType', [
  z.object({ splitType: z.literal('EQUAL'), participantIds: z.array(z.string()).min(1) }),
  z.object({ splitType: z.literal('EXACT'), shares: z.array(expenseShareSchema).min(1) }),
]);

/** POST /trip-expenses */
const createTripExpenseBodySchema = expenseFieldsSchema
  .extend({ tripId: z.string() })
  .and(expenseSplitSchema);

/**
 * PATCH /trip-expenses/:id. Sem `tripId`; o resto é igual ao POST. A API ignora `null` na categoria
 * e no dia: depois de escolhidos, só trocam por outro valor.
 */
const updateTripExpenseBodySchema = expenseFieldsSchema.and(expenseSplitSchema);

const DESCRIPTION_MAX = 200;
const AMOUNT_PATTERN = /^\d{1,10}([.,]\d{1,2})?$/;

/** Formulário "Adicionar despesa": os valores ficam em texto, como a pessoa digita. */
const addExpenseFormSchema = z
  .object({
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
      .refine((value) => toCents(value) > 0, 'O valor precisa ser maior que zero.'),
    payerId: z.string().min(1, 'Escolha quem pagou.'),
    spentOn: z.string(),
    category: z.string(),
    splitType: splitTypeSchema,
    participantIds: z.array(z.string()),
    /** Uma linha por pessoa da viagem; vazio é quem não entra na conta. */
    shares: z.array(
      z.object({
        userId: z.string(),
        amount: z
          .string()
          .trim()
          .refine(
            (value) => value === '' || AMOUNT_PATTERN.test(value),
            'Use só números, como 40 ou 40,50.'
          ),
      })
    ),
  })
  .superRefine((form, context) => {
    if (form.splitType === 'EQUAL' && form.participantIds.length === 0) {
      context.addIssue({
        code: 'custom',
        path: ['participantIds'],
        message: 'Escolha pelo menos uma pessoa para dividir.',
      });
    }

    if (form.splitType !== 'EXACT' || !AMOUNT_PATTERN.test(form.amount.trim())) {
      return;
    }

    const filled = form.shares.filter((share) => share.amount.trim() !== '');
    const sum = filled.reduce((total, share) => total + toCents(share.amount), 0);

    if (filled.length === 0 || sum !== toCents(form.amount)) {
      context.addIssue({
        code: 'custom',
        path: ['shares'],
        message: 'A soma por pessoa precisa dar o valor da despesa.',
      });
    }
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
