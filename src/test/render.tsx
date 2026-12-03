import type { ReactElement } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import MotionProvider from '@/animations/MotionProvider';

interface RenderOptions {
  route?: string;
}

/** Renderiza como o app: React Query (sem retry, para o erro aparecer na hora), Motion e router em memória. */
function renderWithProviders(ui: ReactElement, { route = '/' }: RenderOptions = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MotionProvider>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </MotionProvider>
    </QueryClientProvider>
  );
}

export { renderWithProviders };
