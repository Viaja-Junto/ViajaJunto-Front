import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';
import Moderation from '@/pages/Moderation';
import { buildCurrentUser, buildDestination, buildPage } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession } from '@/test/session';

function useAdmin() {
  let pending = [
    buildDestination({ id: 'd1', name: 'Nova Petrópolis', status: 'PENDING' }),
    buildDestination({ id: 'd2', name: 'Bento', status: 'PENDING' }),
  ];
  const calls: unknown[] = [];
  server.use(
    http.get(apiUrl('/auth/me'), () => HttpResponse.json(buildCurrentUser({ role: 'ADMIN' }))),
    http.get(apiUrl('/destinations/moderation'), () => HttpResponse.json(buildPage(pending))),
    http.get(apiUrl('/tourist-spots/moderation'), () => HttpResponse.json(buildPage([]))),
    http.patch(apiUrl('/destinations/:id/approve'), ({ params }) => {
      calls.push(['approve', params.id]);
      pending = pending.filter((item) => item.id !== params.id);
      return HttpResponse.json({});
    }),
    http.patch(apiUrl('/destinations/:id/reject'), async ({ params, request }) => {
      calls.push(['reject', params.id, await request.json()]);
      pending = pending.filter((item) => item.id !== params.id);
      return HttpResponse.json({});
    })
  );
  return calls;
}

describe('Moderation', () => {
  it('só quem é admin vê a fila', async () => {
    server.use(http.get(apiUrl('/auth/me'), () => HttpResponse.json(buildCurrentUser())));
    startSession();
    renderWithProviders(<Moderation />);

    expect(
      await screen.findByText('Essa área é só para quem modera o catálogo.')
    ).toBeInTheDocument();
  });

  it('aprova e recusa com motivo', async () => {
    const calls = useAdmin();
    startSession();
    renderWithProviders(<Moderation />);

    const bento = (await screen.findByRole('heading', { name: 'Bento' })).closest('article');
    if (!bento) {
      throw new Error('Sugestão não encontrada');
    }
    await userEvent.click(within(bento).getByRole('button', { name: 'Aprovar' }));
    await waitFor(() => expect(screen.queryByText('Bento')).not.toBeInTheDocument());
    expect(await screen.findByText('Bento publicado no Descobrir')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Recusar' }));
    const dialog = screen.getByRole('dialog', { name: 'Recusar sugestão' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Recusar' }));
    expect(within(dialog).getByRole('textbox', { name: 'Motivo' })).toHaveAccessibleDescription(
      /pelo menos 3 letras/
    );

    await userEvent.type(within(dialog).getByRole('textbox', { name: 'Motivo' }), 'Já existe.');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Recusar' }));
    expect(await screen.findByText('Sugestão recusada')).toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByText('Nada esperando por aqui.')).toHaveLength(2));
    expect(calls).toEqual([
      ['approve', 'd2'],
      ['reject', 'd1', { reason: 'Já existe.' }],
    ]);
  });
});
