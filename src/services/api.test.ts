import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';
import { ApiError, api } from '@/services/api';
import { apiUrl, server } from '@/test/server';

describe('api.get', () => {
  it('devolve o JSON e manda só os parâmetros definidos', async () => {
    let receivedUrl = '';
    server.use(
      http.get(apiUrl('/items'), ({ request }) => {
        receivedUrl = request.url;
        return HttpResponse.json([{ id: 1 }]);
      })
    );

    const data = await api.get<{ id: number }[]>('/items', {
      params: { limit: 5, q: undefined, active: true },
    });

    expect(data).toEqual([{ id: 1 }]);
    expect(new URL(receivedUrl).search).toBe('?limit=5&active=true');
  });

  it('devolve undefined no 204', async () => {
    server.use(http.get(apiUrl('/empty'), () => new HttpResponse(null, { status: 204 })));

    await expect(api.get('/empty')).resolves.toBeUndefined();
  });

  it('transforma o erro da API em ApiError com a lista de mensagens', async () => {
    server.use(
      http.get(apiUrl('/invalid'), () =>
        HttpResponse.json(
          { statusCode: 422, message: ['name é obrigatório', 'limit deve ser <= 20'], error: 'x' },
          { status: 422 }
        )
      )
    );

    const error = await api.get('/invalid').catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 422,
      messages: ['name é obrigatório', 'limit deve ser <= 20'],
      message: 'name é obrigatório',
      retryAfter: null,
    });
  });

  it('lê o Retry-After do 429', async () => {
    server.use(
      http.get(apiUrl('/limited'), () =>
        HttpResponse.json(
          { statusCode: 429, message: 'Too Many Requests', error: 'Too Many Requests' },
          { status: 429, headers: { 'Retry-After': '42' } }
        )
      )
    );

    await expect(api.get('/limited')).rejects.toMatchObject({
      status: 429,
      messages: ['Too Many Requests'],
      retryAfter: 42,
    });
  });

  it('cria uma mensagem quando o erro não vem no formato da API', async () => {
    server.use(http.get(apiUrl('/broken'), () => new HttpResponse('Bad Gateway', { status: 502 })));

    await expect(api.get('/broken')).rejects.toMatchObject({
      status: 502,
      message: 'Erro 502',
    });
  });
});
