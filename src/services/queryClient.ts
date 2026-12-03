import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/services/api';

const MAX_RETRIES = 1;

/** Erro 4xx é resposta definitiva da API: repetir não muda o resultado. */
function shouldRetry(failureCount: number, error: unknown) {
  return failureCount < MAX_RETRIES && !(error instanceof ApiError && error.status < 500);
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetry,
      refetchOnWindowFocus: false,
    },
  },
});

export { queryClient, shouldRetry };
