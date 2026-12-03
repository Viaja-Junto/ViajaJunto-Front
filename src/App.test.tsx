import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import MotionProvider from '@/animations/MotionProvider';
import App from '@/App';
import { routes } from '@/router';

function renderWithQueryClient(ui: ReactElement) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <QueryClientProvider client={queryClient}>
      <MotionProvider>{ui}</MotionProvider>
    </QueryClientProvider>
  );
}

function renderRoute(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });

  return renderWithQueryClient(<RouterProvider router={router} />);
}

describe('App', () => {
  it('abre a Home em / com "Descobrir" ativo na navegação', async () => {
    renderWithQueryClient(<App />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Para onde o grupo vai agora?' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Descobrir' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'ViajaJunto, página inicial' })).toHaveAttribute(
      'href',
      '/'
    );
  });

  it('mostra a página de não encontrado em rota desconhecida', () => {
    renderRoute('/rota-que-nao-existe');

    expect(screen.getByRole('heading', { name: 'Esta página não existe.' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar para o início' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Descobrir' })).not.toHaveAttribute('aria-current');
  });
});
