import { z } from 'zod';
import { API_URL, api } from '@/services/api';
import { accessTokenSchema, currentUserSchema } from '@/services/auth/schemas';
import type { LoginBody, RegisterBody } from '@/services/auth/types';

function login(body: LoginBody) {
  return api.post('/auth/login', { schema: accessTokenSchema, body });
}

function register(body: RegisterBody) {
  return api.post('/auth/register', { schema: accessTokenSchema, body });
}

function getCurrentUser(signal?: AbortSignal) {
  return api.get('/auth/me', { schema: currentUserSchema, signal });
}

/** Encerra todas as sessões da conta, em qualquer dispositivo. */
function logout() {
  return api.post('/auth/logout', { schema: z.undefined() });
}

/** Login com Google: navegação de página inteira, nunca `fetch` (o back redireciona ao Google). */
function getGoogleSignInUrl() {
  return `${API_URL}/auth/google`;
}

export { getCurrentUser, getGoogleSignInUrl, login, logout, register };
