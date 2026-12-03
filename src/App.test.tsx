import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import MotionProvider from '@/animations/MotionProvider';
import App from '@/App';
import AppLayout from '@/components/AppLayout';
import RouteError from '@/pages/RouteError';
import { routes } from '@/router';
import { createTestQueryClient } from '@/test/render';

function renderWithQueryClient(ui: ReactElement) {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <MotionProvider>{ui}</MotionProvider>
    </QueryClientProvider>
  );
}

function renderRoute(path: string, routeObjects: RouteObject[] = routes) {
  const router = createMemoryRouter(routeObjects, { initialEntries: [path] });

  return renderWithQueryClient(<RouterProvider router={router} />);
}

afterEach(() => {
  vi.restoreAllMocks();
});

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
    await waitFor(() => expect(document.title).toBe('Descobrir · ViajaJunto'));
  });

  it('carrega a página de não encontrado sob demanda em rota desconhecida', async () => {
    renderRoute('/rota-que-nao-existe');

    expect(
      await screen.findByRole('heading', { name: 'Esta página não existe.' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Voltar para o início' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Descobrir' })).not.toHaveAttribute('aria-current');
    await waitFor(() => expect(document.title).toBe('Página não encontrada · ViajaJunto'));
  });

  it('carrega as telas de entrar e criar conta sob demanda', async () => {
    renderRoute('/entrar');

    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Criar conta' }));
    expect(await screen.findByRole('heading', { name: 'Criar conta' })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe('Criar conta · ViajaJunto'));
  });

  it('o primeiro Tab leva ao link de pular para o conteúdo', async () => {
    renderRoute('/');
    await screen.findByRole('heading', { level: 1 });

    await userEvent.tab();
    const skipLink = screen.getByRole('link', { name: 'Pular para o conteúdo' });
    expect(skipLink).toHaveFocus();
    expect(skipLink).toHaveAttribute('href', '#conteudo');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'conteudo');
  });

  it('mantém o topo na tela quando uma página quebra', async () => {
    function Broken(): never {
      throw new Error('falhou');
    }
    const brokenRoutes: RouteObject[] = [
      {
        Component: AppLayout,
        children: [{ ErrorBoundary: RouteError, children: [{ path: '/', Component: Broken }] }],
      },
    ];

    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderRoute('/', brokenRoutes);

    expect(
      await screen.findByRole('heading', { name: 'Esta página teve um problema.' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Descobrir' })).toBeInTheDocument();
  });
});
