const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

type QueryParams = Record<string, string | number | boolean | undefined>;

interface RequestOptions extends Omit<RequestInit, 'body'> {
  params?: QueryParams;
  body?: unknown;
}

interface ApiErrorBody {
  statusCode: number;
  message: string | string[];
  error: string;
}

class ApiError extends Error {
  readonly status: number;
  readonly messages: string[];
  readonly retryAfter: number | null;

  constructor(status: number, messages: string[], retryAfter: number | null) {
    super(messages[0] ?? `Erro ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.messages = messages;
    this.retryAfter = retryAfter;
  }
}

const buildUrl = (path: string, params?: QueryParams) => {
  const url = new URL(`${API_URL}${path}`);

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined) {
      url.searchParams.set(key, String(value));
    }
  });

  return url;
};

const isApiErrorBody = (value: unknown): value is ApiErrorBody =>
  typeof value === 'object' && value !== null && 'statusCode' in value && 'message' in value;

const toApiError = async (response: Response) => {
  const body: unknown = await response.json().catch(() => null);
  const messages = isApiErrorBody(body) ? [body.message].flat() : [`Erro ${response.status}`];
  const retryAfter = Number(response.headers.get('Retry-After')) || null;

  return new ApiError(response.status, messages, retryAfter);
};

const request = async <T>(
  path: string,
  { params, body, headers, ...init }: RequestOptions = {}
) => {
  const response = await fetch(buildUrl(path, params), {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    throw await toApiError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
};

const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'method' | 'body'>) =>
    request<T>(path, { ...options, method: 'GET' }),
};

export { API_URL, ApiError, api };
export type { QueryParams };
