import { ApiError } from '@/services/api';

/** Texto de erro para a interface, a partir do que a API (ou a rede) devolveu. */
const getErrorMessage = (error: unknown) => {
  if (!(error instanceof ApiError)) {
    return 'Não foi possível falar com o servidor. Confira sua conexão e tente de novo.';
  }

  if (error.status === 429) {
    const wait = error.retryAfter ? ` em ${error.retryAfter} segundos` : ' daqui a pouco';
    return `Muitas tentativas. Tente de novo${wait}.`;
  }

  if (error.status >= 500) {
    return 'O servidor teve um problema ao carregar. Tente de novo em instantes.';
  }

  return error.message;
};

export { getErrorMessage };
