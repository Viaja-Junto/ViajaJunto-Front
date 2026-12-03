import { describe, expect, it } from 'vitest';
import { parseEnv } from '@/constants/env';

describe('parseEnv', () => {
  it('usa a URL informada, sem barra no fim', () => {
    expect(parseEnv({ VITE_API_URL: 'https://api.viajajunto.com/api/' }, true)).toEqual({
      VITE_API_URL: 'https://api.viajajunto.com/api',
    });
  });

  it('cai na API local fora da produção', () => {
    expect(parseEnv({}, false).VITE_API_URL).toBe('http://localhost:3000/api');
  });

  it('quebra na produção sem a URL da API', () => {
    expect(() => parseEnv({}, true)).toThrow(/Variáveis de ambiente inválidas[\s\S]*VITE_API_URL/);
  });

  it('quebra com URL inválida', () => {
    expect(() => parseEnv({ VITE_API_URL: 'localhost' }, false)).toThrow(
      /VITE_API_URL precisa ser uma URL/
    );
  });
});
