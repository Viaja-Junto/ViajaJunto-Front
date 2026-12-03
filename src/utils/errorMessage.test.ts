import { describe, expect, it } from 'vitest';
import { ApiError } from '@/services/api';
import { getErrorMessage } from '@/utils/errorMessage';

describe('getErrorMessage', () => {
  it('explica falha de rede', () => {
    expect(getErrorMessage(new ApiError({ kind: 'network' }))).toMatch(/Confira sua conexão/);
  });

  it('explica o tempo limite', () => {
    expect(getErrorMessage(new ApiError({ kind: 'timeout' }))).toBe(
      'O servidor demorou para responder. Tente de novo em instantes.'
    );
  });

  it('explica a resposta fora do contrato', () => {
    expect(getErrorMessage(new ApiError({ kind: 'invalid-response' }))).toMatch(
      /respondeu de um jeito inesperado/
    );
  });

  it('usa uma mensagem neutra para erro que não veio da API', () => {
    expect(getErrorMessage(new TypeError('x is undefined'))).toBe(
      'Algo não saiu como esperado. Tente de novo.'
    );
    expect(getErrorMessage(new ApiError({}))).toBe('Algo não saiu como esperado. Tente de novo.');
  });

  it('mostra o tempo de espera no 429', () => {
    expect(getErrorMessage(new ApiError({ status: 429, retryAfter: 30 }))).toBe(
      'Muitas tentativas. Tente de novo em 30 segundos.'
    );
  });

  it('usa "daqui a pouco" no 429 sem Retry-After', () => {
    expect(getErrorMessage(new ApiError({ status: 429 }))).toBe(
      'Muitas tentativas. Tente de novo daqui a pouco.'
    );
  });

  it('usa uma mensagem genérica para erro do servidor', () => {
    expect(
      getErrorMessage(new ApiError({ status: 503, messages: ['Service Unavailable'] }))
    ).toMatch(/servidor teve um problema/);
  });

  it('repassa a mensagem da API nos demais erros', () => {
    expect(
      getErrorMessage(new ApiError({ status: 404, messages: ['Destino não encontrado'] }))
    ).toBe('Destino não encontrado');
    expect(getErrorMessage(new ApiError({ status: 400 }))).toBe(
      'Algo não saiu como esperado. Tente de novo.'
    );
  });
});
