import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import MySubmissions from '@/pages/MySubmissions';
import { buildDestination, buildPage, buildTouristSpot } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession } from '@/test/session';

describe('MySubmissions', () => {
  it('mostra o status, o motivo da recusa e apaga a sugestão', async () => {
    let destinations = [
      buildDestination({
        id: 'd1',
        name: 'Nova Petrópolis',
        status: 'REJECTED',
        rejectionReason: 'Já existe.',
      }),
      buildDestination({ id: 'd2', name: 'Gramado', status: 'APPROVED' }),
    ];
    server.use(
      http.get(apiUrl('/destinations/mine'), () => HttpResponse.json(buildPage(destinations))),
      http.get(apiUrl('/tourist-spots/mine'), () =>
        HttpResponse.json(buildPage([buildTouristSpot({ name: 'Lago', status: 'PENDING' })]))
      ),
      http.delete(apiUrl('/destinations/:id'), ({ params }) => {
        destinations = destinations.filter((item) => item.id !== params.id);
        return new HttpResponse(null, { status: 204 });
      })
    );
    startSession();
    renderWithProviders(<MySubmissions />);

    const rejected = (await screen.findByRole('heading', { name: 'Nova Petrópolis' })).closest(
      'article'
    );
    if (!rejected) {
      throw new Error('Sugestão não encontrada');
    }
    expect(within(rejected).getByText('Recusada')).toBeInTheDocument();
    expect(within(rejected).getByText('Motivo: Já existe.')).toBeInTheDocument();
    expect(screen.getByText('Em análise')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Apagar' })).toHaveLength(2);

    await userEvent.click(within(rejected).getByRole('button', { name: 'Apagar' }));
    await waitFor(() => expect(screen.queryByText('Nova Petrópolis')).not.toBeInTheDocument());
  });

  it('avisa quando a foto não subiu e quando não há sugestões', async () => {
    server.use(
      http.get(apiUrl('/destinations/mine'), () => HttpResponse.json(buildPage([]))),
      http.get(apiUrl('/tourist-spots/mine'), () => new HttpResponse(null, { status: 500 }))
    );
    startSession();
    renderWithProviders(
      <Routes>
        <Route path="/minhas" element={<MySubmissions />} />
      </Routes>,
      { route: '/minhas' }
    );

    expect(await screen.findByText('Você ainda não sugeriu destinos.')).toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor teve um problema/);
  });
});
