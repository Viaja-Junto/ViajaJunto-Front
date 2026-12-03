import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import DestinationDetail from '@/pages/DestinationDetail';
import SpotDetail from '@/pages/SpotDetail';
import { buildDestination, buildPage, buildTouristSpot } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';

const REVIEW = {
  id: 'r1',
  rating: 5,
  comment: 'O grupo inteiro amou.',
  authorName: 'Ana Souza',
  createdAt: '2026-12-03T12:00:00.000Z',
};
const GRAMADO = {
  ...buildDestination({ id: 'gramado', description: 'Cidade serrana.' }),
  latestReviews: [REVIEW],
};
const LAGO = buildTouristSpot({
  id: 'lago',
  name: 'Lago Negro',
  destinationId: 'gramado',
  address: 'Rua A, 10',
});

function renderAt(route: string) {
  return renderWithProviders(
    <Routes>
      <Route path="/destinos/:destinationId" element={<DestinationDetail />} />
      <Route path="/pontos/:spotId" element={<SpotDetail />} />
    </Routes>,
    { route }
  );
}

describe('DestinationDetail', () => {
  it('mostra o destino, os pontos turísticos e as avaliações, e abre um ponto', async () => {
    server.use(
      http.get(apiUrl('/destinations/:id/details'), () => HttpResponse.json(GRAMADO)),
      http.get(apiUrl('/tourist-spots'), () => HttpResponse.json(buildPage([LAGO]))),
      http.get(apiUrl('/tourist-spots/:id/details'), () =>
        HttpResponse.json({ ...LAGO, latestReviews: [] })
      )
    );
    renderAt('/destinos/gramado');

    expect(await screen.findByRole('heading', { level: 1, name: 'Gramado' })).toBeInTheDocument();
    expect(screen.getByText('Cidade, Brasil')).toBeInTheDocument();
    expect(screen.getByText('Cidade serrana.')).toBeInTheDocument();
    expect(screen.getByText('O grupo inteiro amou.')).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe('Gramado · ViajaJunto'));

    await userEvent.click(await screen.findByRole('link', { name: 'Lago Negro' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Lago Negro' })
    ).toBeInTheDocument();
    expect(screen.getByText('Rua A, 10')).toBeInTheDocument();
    expect(screen.getByText('Ainda sem avaliações.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ver o destino/ })).toHaveAttribute(
      'href',
      '/destinos/gramado'
    );
  });

  it('avisa quando o destino não tem pontos publicados', async () => {
    server.use(
      http.get(apiUrl('/destinations/:id/details'), () => HttpResponse.json(GRAMADO)),
      http.get(apiUrl('/tourist-spots'), () => HttpResponse.json(buildPage([])))
    );
    renderAt('/destinos/gramado');

    expect(
      await screen.findByText('Ainda não há pontos turísticos publicados em Gramado.')
    ).toBeInTheDocument();
  });

  it('diz que não encontrou o destino ou o ponto no 404', async () => {
    server.use(
      http.get(apiUrl('/destinations/:id/details'), () => new HttpResponse(null, { status: 404 })),
      http.get(apiUrl('/tourist-spots/:id/details'), () => new HttpResponse(null, { status: 404 }))
    );
    const { unmount } = renderAt('/destinos/sumiu');
    expect(await screen.findByText(/Não encontramos esse destino/)).toBeInTheDocument();
    unmount();

    renderAt('/pontos/sumiu');
    expect(await screen.findByText(/Não encontramos esse ponto turístico/)).toBeInTheDocument();
  });

  it('mostra o erro e tenta de novo', async () => {
    server.use(
      http.get(apiUrl('/destinations/:id/details'), () => new HttpResponse(null, { status: 500 }))
    );
    renderAt('/destinos/gramado');

    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor teve um problema/);
    server.use(
      http.get(apiUrl('/destinations/:id/details'), () => HttpResponse.json(GRAMADO)),
      http.get(apiUrl('/tourist-spots'), () => HttpResponse.json(buildPage([])))
    );
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Gramado' })).toBeInTheDocument();
  });

  it('mostra o erro do ponto e tenta de novo', async () => {
    server.use(
      http.get(apiUrl('/tourist-spots/:id/details'), () => new HttpResponse(null, { status: 500 }))
    );
    renderAt('/pontos/lago');

    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor teve um problema/);
    server.use(
      http.get(apiUrl('/tourist-spots/:id/details'), () =>
        HttpResponse.json({ ...LAGO, latestReviews: [] })
      )
    );
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Lago Negro' })
    ).toBeInTheDocument();
  });
});
