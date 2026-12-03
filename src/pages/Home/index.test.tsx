import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';
import Home from '@/pages/Home';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';

function getSection(name: string) {
  return screen.getByRole('region', { name });
}

describe('Home', () => {
  it('mostra o esqueleto enquanto carrega', () => {
    renderWithProviders(<Home />);

    expect(screen.getByLabelText('Carregando destinos')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByLabelText('Carregando pontos turísticos')).toBeInTheDocument();
  });

  it('lista os destinos e pontos mais bem avaliados vindos da API', async () => {
    renderWithProviders(<Home />);

    const destinations = getSection('Destinos mais bem avaliados');
    expect(await within(destinations).findByText('Gramado')).toBeInTheDocument();
    expect(within(destinations).getByText('Cidade')).toBeInTheDocument();
    expect(within(destinations).getByText('4,8')).toBeInTheDocument();
    expect(within(destinations).getByRole('img', { name: 'Foto de Gramado' })).toBeInTheDocument();
    expect(within(destinations).getByText('Bento Gonçalves')).toBeInTheDocument();

    const spots = getSection('Pontos turísticos em destaque');
    expect(await within(spots).findByText('Lago Negro')).toBeInTheDocument();
    expect(within(spots).getByText('Parque, Gramado, RS')).toBeInTheDocument();
    expect(within(spots).getByText('Histórico, Gramado, RS')).toBeInTheDocument();
  });

  it('pede à API a quantidade de itens de cada ranking', async () => {
    const limits: Record<string, string | null> = {};
    server.use(
      http.get(apiUrl('/destinations/top'), ({ request }) => {
        limits.destinations = new URL(request.url).searchParams.get('limit');
        return HttpResponse.json([]);
      }),
      http.get(apiUrl('/tourist-spots/top'), ({ request }) => {
        limits.spots = new URL(request.url).searchParams.get('limit');
        return HttpResponse.json([]);
      })
    );

    renderWithProviders(<Home />);

    await screen.findByText(/Nenhum destino avaliado ainda/);
    expect(limits).toEqual({ destinations: '6', spots: '8' });
  });

  it('mostra o estado vazio quando ainda não há avaliações', async () => {
    server.use(
      http.get(apiUrl('/destinations/top'), () => HttpResponse.json([])),
      http.get(apiUrl('/tourist-spots/top'), () => HttpResponse.json([]))
    );

    renderWithProviders(<Home />);

    expect(await screen.findByText(/Nenhum destino avaliado ainda/)).toBeInTheDocument();
    expect(await screen.findByText(/Nenhum ponto turístico avaliado ainda/)).toBeInTheDocument();
  });

  it('mostra o erro e recarrega ao tentar de novo', async () => {
    let attempts = 0;
    server.use(
      http.get(apiUrl('/destinations/top'), () => {
        attempts += 1;
        return attempts === 1
          ? HttpResponse.json(
              { statusCode: 500, message: 'Internal', error: 'Internal' },
              { status: 500 }
            )
          : HttpResponse.json([]);
      }),
      http.get(apiUrl('/tourist-spots/top'), () => HttpResponse.error())
    );

    renderWithProviders(<Home />);

    const destinations = getSection('Destinos mais bem avaliados');
    expect(await within(destinations).findByRole('alert')).toHaveTextContent(
      'O servidor teve um problema ao carregar.'
    );
    expect(
      await within(getSection('Pontos turísticos em destaque')).findByRole('alert')
    ).toHaveTextContent('Confira sua conexão');

    await userEvent.click(within(destinations).getByRole('button', { name: 'Tentar de novo' }));

    expect(
      await within(destinations).findByText(/Nenhum destino avaliado ainda/)
    ).toBeInTheDocument();
  });
});
