import { ApiError } from '@/services/api';

const MESSAGES = {
  network: 'Não foi possível falar com o servidor. Confira sua conexão e tente de novo.',
  timeout: 'O servidor demorou para responder. Tente de novo em instantes.',
  server: 'O servidor teve um problema ao carregar. Tente de novo em instantes.',
  'invalid-response': 'O servidor respondeu de um jeito inesperado. Tente de novo em instantes.',
  unknown: 'Algo não saiu como esperado. Tente de novo.',
} as const;

function getRateLimitMessage(retryAfter: number | null) {
  const wait = retryAfter ? ` em ${retryAfter} segundos` : ' daqui a pouco';
  return `Muitas tentativas. Tente de novo${wait}.`;
}

/** Texto de erro para a interface, a partir do que a API (ou a rede) devolveu. */
function getErrorMessage(error: unknown) {
  if (!(error instanceof ApiError)) {
    return MESSAGES.unknown;
  }

  if (error.kind !== 'http') {
    return MESSAGES[error.kind];
  }

  if (error.status === null) {
    return MESSAGES.unknown;
  }

  if (error.status === 429) {
    return getRateLimitMessage(error.retryAfter);
  }

  if (error.status >= 500) {
    return MESSAGES.server;
  }

  return error.messages[0] ?? MESSAGES.unknown;
}

export { getErrorMessage };
