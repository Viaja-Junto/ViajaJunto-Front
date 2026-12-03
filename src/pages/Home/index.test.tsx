import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Home from '@/pages/Home';
import {
  buildDestination,
  buildTouristSpot,
  buildTrip,
  buildTripDestination,
  buildTripDestinationPage,
  buildTripPage,
} from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession } from '@/test/session';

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

    const destinations = getSection('Explore destinos');
    expect(await within(destinations).findByText('Gramado')).toBeInTheDocument();
    // A categoria do cartão (a mesma palavra também é uma das pílulas de estilo).
    expect(within(within(destinations).getByRole('list')).getByText('Cidade')).toBeInTheDocument();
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

    const destinations = getSection('Explore destinos');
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

const SPOTS_WITH_PHOTOS = [
  buildTouristSpot({ id: 's1', name: 'Cataratas', photoUrl: 'https://fotos/cataratas.jpg' }),
  buildTouristSpot({ id: 's2', name: 'Cristo Redentor', photoUrl: 'https://fotos/cristo.jpg' }),
  buildTouristSpot({ id: 's3', name: 'Lago Negro', photoUrl: 'https://fotos/lago.jpg' }),
];

describe('Home: abertura', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('para quem não entrou, convida a criar conta e mostra o mosaico dos pontos', async () => {
    server.use(http.get(apiUrl('/tourist-spots/top'), () => HttpResponse.json(SPOTS_WITH_PHOTOS)));
    renderWithProviders(<Home />);

    const hero = getSection('Para onde o grupo vai agora?');
    expect(within(hero).getByRole('link', { name: 'Começar a planejar' })).toHaveAttribute(
      'href',
      '/cadastro'
    );
    expect(within(hero).getByRole('link', { name: 'Já tenho conta' })).toHaveAttribute(
      'href',
      '/entrar'
    );
    expect(await within(hero).findByRole('img', { name: 'Foto de Cataratas' })).toBeInTheDocument();
    expect(within(hero).getByText('Cristo Redentor')).toBeInTheDocument();
    expect(within(hero).queryByText('Sua próxima viagem')).not.toBeInTheDocument();
  });

  it('sem 3 fotos, não mostra o mosaico', async () => {
    server.use(
      http.get(apiUrl('/tourist-spots/top'), () => HttpResponse.json(SPOTS_WITH_PHOTOS.slice(0, 2)))
    );
    renderWithProviders(<Home />);

    await screen.findAllByText('Cristo Redentor');
    expect(
      within(getSection('Para onde o grupo vai agora?')).queryByRole('img')
    ).not.toBeInTheDocument();
  });

  it('para quem entrou, mostra a próxima viagem sobre o mosaico, com a rota', async () => {
    startSession();
    vi.useFakeTimers({ now: new Date(2026, 11, 3), toFake: ['Date'] });
    server.use(
      http.get(apiUrl('/tourist-spots/top'), () => HttpResponse.json(SPOTS_WITH_PHOTOS)),
      http.get(apiUrl('/trips'), () =>
        HttpResponse.json(
          buildTripPage([
            buildTrip({ id: 'passada', name: 'Já foi', status: 'COMPLETED' }),
            buildTrip({
              id: 'depois',
              name: 'Carnaval',
              startDate: '2027-02-12T00:00:00.000Z',
              endDate: '2027-02-17T00:00:00.000Z',
            }),
            buildTrip({ id: 'trip-1', name: 'Férias no Sul' }),
            buildTrip({ id: 'sem-data', name: 'Um dia', startDate: null, endDate: null }),
          ])
        )
      ),
      http.get(apiUrl('/trip-destinations'), () =>
        HttpResponse.json(
          buildTripDestinationPage(
            ['poa', 'gramado', 'canela', 'bento'].map((destinationId, index) =>
              buildTripDestination({ id: `s${index}`, destinationId })
            )
          )
        )
      ),
      http.get(apiUrl('/destinations/:id'), ({ params }) =>
        HttpResponse.json(
          buildDestination({ id: String(params.id), name: `Destino ${String(params.id)}` })
        )
      )
    );
    renderWithProviders(<Home />);

    const hero = getSection('Para onde o grupo vai agora?');
    expect(within(hero).getByRole('link', { name: 'Planejar uma viagem' })).toHaveAttribute(
      'href',
      '/viagens'
    );
    expect(await within(hero).findByText('Sua próxima viagem')).toBeInTheDocument();
    expect(within(hero).getByRole('link', { name: 'Férias no Sul' })).toHaveAttribute(
      'href',
      '/viagens/trip-1'
    );
    expect(within(hero).getByText('Planejando, faltam 7 dias')).toBeInTheDocument();
    expect(await within(hero).findByText('Destino poa')).toBeInTheDocument();
    expect(within(hero).getByText('+1')).toBeInTheDocument();
  });
});

describe('Home: destinos por estilo', () => {
  it('troca os mais bem avaliados pelos destinos de uma categoria', async () => {
    let category: string | null = null;
    server.use(
      http.get(apiUrl('/destinations'), ({ request }) => {
        category = new URL(request.url).searchParams.get('category');
        return HttpResponse.json({
          data: [buildDestination({ id: 'floripa', name: 'Florianópolis', category: 'BEACH' })],
          meta: { page: 1, limit: 6, total: 1, totalPages: 1, hasNext: false, hasPrevious: false },
        });
      })
    );
    renderWithProviders(<Home />);
    const destinations = getSection('Explore destinos');
    await within(destinations).findByText('Gramado');

    await userEvent.click(within(destinations).getByRole('button', { name: 'Praia' }));
    expect(within(destinations).getByRole('button', { name: 'Praia' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(await within(destinations).findByText('Florianópolis')).toBeInTheDocument();
    expect(category).toBe('BEACH');

    server.use(
      http.get(apiUrl('/destinations'), () =>
        HttpResponse.json({
          data: [],
          meta: { page: 1, limit: 6, total: 0, totalPages: 0, hasNext: false, hasPrevious: false },
        })
      )
    );
    await userEvent.click(within(destinations).getByRole('button', { name: 'Natureza' }));
    expect(
      await within(destinations).findByText('Ainda não há destinos de natureza publicados.')
    ).toBeInTheDocument();

    await userEvent.click(within(destinations).getByRole('button', { name: 'Mais bem avaliados' }));
    expect(await within(destinations).findByText('Gramado')).toBeInTheDocument();
  });
});
