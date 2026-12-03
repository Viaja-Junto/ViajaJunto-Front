import type { ReactElement } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import MotionProvider from '@/animations/MotionProvider';
import { createQueryClient } from '@/services/queryClient';

interface RenderOptions {
  route?: string;
}

/** O cliente do app, sem repetição: nos testes o erro aparece na hora. */
function createTestQueryClient() {
  const queryClient = createQueryClient();
  const defaults = queryClient.getDefaultOptions();
  queryClient.setDefaultOptions({ ...defaults, queries: { ...defaults.queries, retry: false } });

  return queryClient;
}

/** Renderiza como o app: React Query (sem retry, para o erro aparecer na hora), Motion e router em memória. */
function renderWithProviders(ui: ReactElement, { route = '/' }: RenderOptions = {}) {
  const queryClient = createTestQueryClient();

  return render(
    <QueryClientProvider client={queryClient}>
      <MotionProvider>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </MotionProvider>
    </QueryClientProvider>
  );
}

export { createTestQueryClient, renderWithProviders };
