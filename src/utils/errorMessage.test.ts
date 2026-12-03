import { describe, expect, it } from 'vitest';
import { ApiError } from '@/services/api';
import { getErrorMessage } from '@/utils/errorMessage';

describe('getErrorMessage', () => {
  it('explica falha de rede quando não é um ApiError', () => {
    expect(getErrorMessage(new TypeError('Failed to fetch'))).toMatch(/Confira sua conexão/);
  });

  it('mostra o tempo de espera no 429', () => {
    expect(getErrorMessage(new ApiError(429, ['Too Many Requests'], 30))).toBe(
      'Muitas tentativas. Tente de novo em 30 segundos.'
    );
  });

  it('usa "daqui a pouco" no 429 sem Retry-After', () => {
    expect(getErrorMessage(new ApiError(429, [], null))).toBe(
      'Muitas tentativas. Tente de novo daqui a pouco.'
    );
  });

  it('usa uma mensagem genérica para erro do servidor', () => {
    expect(getErrorMessage(new ApiError(503, ['Service Unavailable'], null))).toMatch(
      /servidor teve um problema/
    );
  });

  it('repassa a mensagem da API nos demais erros', () => {
    expect(getErrorMessage(new ApiError(404, ['Destino não encontrado'], null))).toBe(
      'Destino não encontrado'
    );
  });
});
