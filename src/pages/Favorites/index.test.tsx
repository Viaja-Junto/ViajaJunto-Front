import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';
import Favorites from '@/pages/Favorites';
import { buildDestination, buildPage, buildTouristSpot } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession } from '@/test/session';

describe('Favorites', () => {
  it('mostra os destinos e os pontos salvos', async () => {
    startSession();
    server.use(
      http.get(apiUrl('/favorites/destinations'), () =>
        HttpResponse.json(buildPage([buildDestination()]))
      ),
      http.get(apiUrl('/favorites/tourist-spots'), () =>
        HttpResponse.json(buildPage([buildTouristSpot({ name: 'Lago Negro' })]))
      )
    );
    renderWithProviders(<Favorites />);

    expect(screen.getByLabelText('Carregando destinos')).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Gramado' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Lago Negro' })).toBeInTheDocument();
  });

  it('avisa quando não há nada salvo', async () => {
    startSession();
    server.use(
      http.get(apiUrl('/favorites/destinations'), () => HttpResponse.json(buildPage([]))),
      http.get(apiUrl('/favorites/tourist-spots'), () => HttpResponse.json(buildPage([])))
    );
    renderWithProviders(<Favorites />);

    expect(await screen.findByText('Nenhum destino salvo ainda.')).toBeInTheDocument();
    expect(screen.getByText('Nenhum ponto turístico salvo ainda.')).toBeInTheDocument();
  });

  it('mostra o erro e tenta de novo', async () => {
    startSession();
    server.use(
      http.get(apiUrl('/favorites/destinations'), () => new HttpResponse(null, { status: 500 })),
      http.get(apiUrl('/favorites/tourist-spots'), () => HttpResponse.json(buildPage([])))
    );
    renderWithProviders(<Favorites />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor teve um problema/);
    server.use(
      http.get(apiUrl('/favorites/destinations'), () =>
        HttpResponse.json(buildPage([buildDestination()]))
      )
    );
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByRole('link', { name: 'Gramado' })).toBeInTheDocument();
  });
});
