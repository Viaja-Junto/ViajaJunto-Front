import { z } from 'zod';
import { api } from '@/services/api';
import {
  expenseBalanceSchema,
  tripExpensePageSchema,
  tripExpenseSchema,
} from '@/services/tripExpenses/schemas';
import type { CreateTripExpenseBody, UpdateTripExpenseBody } from '@/services/tripExpenses/types';

/** O máximo por página da API. */
const EXPENSES_LIMIT = 100;

/** Despesas da viagem, das mais recentes para as mais antigas. */
function listTripExpenses(tripId: string, signal?: AbortSignal) {
  return api.get('/trip-expenses', {
    schema: tripExpensePageSchema,
    params: { tripId, limit: EXPENSES_LIMIT },
    signal,
  });
}

function getExpenseBalance(tripId: string, signal?: AbortSignal) {
  return api.get(`/trips/${encodeURIComponent(tripId)}/expenses/balance`, {
    schema: expenseBalanceSchema,
    signal,
  });
}

function createTripExpense(body: CreateTripExpenseBody) {
  return api.post('/trip-expenses', { schema: tripExpenseSchema, body });
}

function updateTripExpense(id: string, body: UpdateTripExpenseBody) {
  return api.patch(`/trip-expenses/${encodeURIComponent(id)}`, { schema: tripExpenseSchema, body });
}

function deleteTripExpense(id: string) {
  return api.delete(`/trip-expenses/${encodeURIComponent(id)}`, { schema: z.undefined() });
}

export {
  createTripExpense,
  deleteTripExpense,
  getExpenseBalance,
  listTripExpenses,
  updateTripExpense,
};
