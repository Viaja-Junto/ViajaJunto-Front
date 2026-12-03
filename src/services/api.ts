import { z } from 'zod';
import { env } from '@/constants/env';
import { REQUEST_TIMEOUT_MS } from '@/constants/http';
import { getActiveToken, useSessionStore } from '@/stores/useSessionStore';

const API_URL = env.VITE_API_URL;

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

type QueryParams = Record<string, string | number | boolean | undefined>;

interface RequestOptions<Schema extends z.ZodType> extends Omit<RequestInit, 'body' | 'method'> {
  /** Schema da resposta (`services/<dominio>/schemas.ts`). Resposta fora dele vira `ApiError`. */
  schema: Schema;
  params?: QueryParams;
  body?: unknown;
  /** Sobrescreve o `REQUEST_TIMEOUT_MS` (ex.: upload de foto). */
  timeoutMs?: number;
}

type ReadOptions<Schema extends z.ZodType> = Omit<RequestOptions<Schema>, 'body'>;

const apiErrorBodySchema = z.object({
  statusCode: z.number(),
  message: z.union([z.string(), z.array(z.string())]),
});

/**
 * - `http`: a API respondeu com erro (`status` preenchido).
 * - `timeout`: passou do tempo limite sem resposta.
 * - `network`: não chegou ao servidor (sem internet, CORS, API fora do ar).
 * - `invalid-response`: a API respondeu, mas fora do schema (contrato quebrado).
 */
type ApiErrorKind = 'http' | 'timeout' | 'network' | 'invalid-response';

interface ApiErrorInit {
  kind?: ApiErrorKind;
  status?: number | null;
  messages?: string[];
  retryAfter?: number | null;
}

class ApiError extends Error {
  readonly kind: ApiErrorKind;
  /** Status HTTP. `null` quando não houve resposta de erro (`timeout` e `network`). */
  readonly status: number | null;
  readonly messages: string[];
  /** Segundos do header `Retry-After` (429). */
  readonly retryAfter: number | null;

  constructor({ kind = 'http', status = null, messages = [], retryAfter = null }: ApiErrorInit) {
    super(messages[0] ?? `ApiError ${status ?? kind}`);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.messages = messages;
    this.retryAfter = retryAfter;
  }
}

function buildUrl(path: string, params?: QueryParams) {
  const url = new URL(`${API_URL}${path}`);

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  });

  return url;
}

async function toHttpError(response: Response) {
  const body = apiErrorBodySchema.safeParse(await response.json().catch(() => null));
  const messages = body.success ? [body.data.message].flat() : [];
  const retryAfter = Number(response.headers.get('Retry-After')) || null;

  return new ApiError({ status: response.status, messages, retryAfter });
}

/** Cancelamento pedido por quem chamou (ex.: React Query) segue como está; o resto vira `ApiError`. */
function toRequestError(error: unknown, callerSignal: AbortSignal | null, timeout: AbortSignal) {
  if (callerSignal?.aborted) {
    return error;
  }

  return new ApiError({ kind: timeout.aborted ? 'timeout' : 'network' });
}

async function readBody(response: Response) {
  if (response.status === 204) {
    return undefined;
  }

  return response.json().catch(() => {
    throw new ApiError({ kind: 'invalid-response', status: response.status });
  });
}

function parseBody<Schema extends z.ZodType>(schema: Schema, body: unknown, path: string) {
  const result = schema.safeParse(body);

  if (!result.success) {
    if (import.meta.env.DEV) {
      console.error(`Resposta fora do contrato em ${path}:\n${z.prettifyError(result.error)}`);
    }

    throw new ApiError({ kind: 'invalid-response' });
  }

  return result.data;
}

/** Header de autenticação, se houver sessão válida. */
function getAuthHeader(): Record<string, string> {
  const token = getActiveToken(useSessionStore.getState());
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * 401 numa requisição que levou token: a sessão acabou (expirou ou saiu em outro dispositivo).
 * Limpar a sessão já basta: as rotas protegidas mandam para o login, com a rota de volta.
 * 401 sem token (ex.: senha errada no login) é só um erro do formulário.
 */
function endSessionIfRejected(response: Response, sentToken: boolean) {
  if (response.status === 401 && sentToken) {
    useSessionStore.getState().signOut();
  }
}

async function request<Schema extends z.ZodType>(
  method: HttpMethod,
  path: string,
  options: RequestOptions<Schema>
): Promise<z.output<Schema>> {
  const {
    schema,
    params,
    body,
    headers,
    signal = null,
    timeoutMs = REQUEST_TIMEOUT_MS,
    ...init
  } = options;
  const timeout = AbortSignal.timeout(timeoutMs);
  const authHeader = getAuthHeader();

  const response = await fetch(buildUrl(path, params), {
    ...init,
    method,
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    headers: {
      Accept: 'application/json',
      ...authHeader,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch((error: unknown) => {
    throw toRequestError(error, signal, timeout);
  });

  if (!response.ok) {
    endSessionIfRejected(response, 'Authorization' in authHeader);
    throw await toHttpError(response);
  }

  return parseBody(schema, await readBody(response), path);
}

const api = {
  get: <Schema extends z.ZodType>(path: string, options: ReadOptions<Schema>) =>
    request('GET', path, options),
  post: <Schema extends z.ZodType>(path: string, options: RequestOptions<Schema>) =>
    request('POST', path, options),
  put: <Schema extends z.ZodType>(path: string, options: RequestOptions<Schema>) =>
    request('PUT', path, options),
  patch: <Schema extends z.ZodType>(path: string, options: RequestOptions<Schema>) =>
    request('PATCH', path, options),
  delete: <Schema extends z.ZodType>(path: string, options: ReadOptions<Schema>) =>
    request('DELETE', path, options),
};

export { API_URL, ApiError, api };
export type { ApiErrorKind, QueryParams };
