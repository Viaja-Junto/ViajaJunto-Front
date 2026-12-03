import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';
import TopBarSearch from '@/components/TopBar/components/TopBarSearch';
import Search from '@/pages/Search';
import { buildDestination, buildPage, buildTouristSpot } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';

function Location() {
  return <output data-testid="url">{useLocation().search}</output>;
}

function renderSearch(route = '/buscar') {
  return renderWithProviders(
    <>
      <Search />
      <Location />
    </>,
    { route }
  );
}

describe('Search', () => {
  it('busca destinos pelo nome e guarda o termo na URL', async () => {
    const queries: string[] = [];
    server.use(
      http.get(apiUrl('/destinations'), ({ request }) => {
        queries.push(new URL(request.url).search);
        return HttpResponse.json(buildPage([buildDestination()]));
      })
    );
    renderSearch();

    expect(await screen.findByRole('link', { name: 'Gramado' })).toBeInTheDocument();
    expect(screen.getByText('1 resultado')).toBeInTheDocument();

    await userEvent.type(screen.getByRole('textbox', { name: 'O que você procura' }), 'gra');
    await screen.findByText(
      (_, element) =>
        element?.getAttribute('data-testid') === 'url' && element.textContent === '?q=gra'
    );
    await waitFor(() => expect(queries.at(-1)).toContain('q=gra'));
  });

  it('troca para pontos turísticos e filtra a categoria', async () => {
    const queries: string[] = [];
    server.use(
      http.get(apiUrl('/tourist-spots'), ({ request }) => {
        queries.push(new URL(request.url).search);
        return HttpResponse.json(buildPage([buildTouristSpot({ name: 'Lago Negro' })]));
      })
    );
    renderSearch('/buscar?q=lago');

    await userEvent.click(screen.getByRole('button', { name: 'Pontos turísticos' }));
    expect(await screen.findByRole('link', { name: 'Lago Negro' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Parque' }));

    expect(screen.getByRole('button', { name: 'Parque' })).toHaveAttribute('aria-pressed', 'true');
    expect(await screen.findByTestId('url')).toHaveTextContent('tipo=pontos');
    await waitFor(() => expect(queries.at(-1)).toContain('category=PARK'));
    expect(queries.at(-1)).toContain('sort=name');
  });

  it('avisa quando não acha nada e mostra o erro', async () => {
    server.use(http.get(apiUrl('/destinations'), () => HttpResponse.json(buildPage([]))));
    const { unmount } = renderSearch('/buscar?q=xyz');
    expect(
      await screen.findByText('Nada encontrado com "xyz". Tente outro nome ou tire o filtro.')
    ).toBeInTheDocument();
    unmount();

    server.use(http.get(apiUrl('/destinations'), () => new HttpResponse(null, { status: 500 })));
    renderSearch('/buscar?categoria=BEACH');
    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor teve um problema/);
  });
});

describe('Search: vindo da barra do topo', () => {
  it('com a tela já aberta, recomeça com o termo novo', async () => {
    server.use(
      http.get(apiUrl('/destinations'), () => HttpResponse.json(buildPage([buildDestination()])))
    );
    renderWithProviders(
      <>
        <TopBarSearch />
        <Search />
      </>,
      { route: '/buscar?q=Rio' }
    );
    const field = screen.getByRole('textbox', { name: 'O que você procura' });
    expect(field).toHaveValue('Rio');

    await userEvent.click(screen.getByRole('button', { name: 'Buscar lugares' }));
    await userEvent.type(screen.getByRole('searchbox'), 'Gramado{Enter}');

    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: 'O que você procura' })).toHaveValue('Gramado')
    );
  });
});
