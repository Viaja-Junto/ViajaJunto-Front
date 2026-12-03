import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';
import FavoriteButton from '@/components/FavoriteButton';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession } from '@/test/session';

describe('FavoriteButton', () => {
  it('não aparece para quem não entrou', () => {
    renderWithProviders(<FavoriteButton kind="destinations" id="gramado" name="Gramado" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('salva e tira dos favoritos', async () => {
    startSession();
    const ids = { destinationIds: [] as string[], touristSpotIds: [] as string[] };
    const calls: string[] = [];
    server.use(
      http.get(apiUrl('/favorites/ids'), () => HttpResponse.json(ids)),
      http.put(apiUrl('/favorites/destinations/:id'), ({ params }) => {
        calls.push(`PUT ${String(params.id)}`);
        ids.destinationIds = [String(params.id)];
        return new HttpResponse(null, { status: 204 });
      }),
      http.delete(apiUrl('/favorites/destinations/:id'), ({ params }) => {
        calls.push(`DELETE ${String(params.id)}`);
        ids.destinationIds = [];
        return new HttpResponse(null, { status: 204 });
      })
    );
    renderWithProviders(<FavoriteButton kind="destinations" id="gramado" name="Gramado" />);

    const save = await screen.findByRole('button', { name: 'Salvar Gramado nos favoritos' });
    expect(save).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(save);
    const remove = await screen.findByRole('button', { name: 'Tirar Gramado dos favoritos' });
    await waitFor(() => expect(remove).toBeEnabled());
    expect(await screen.findByText('Gramado salvo nos favoritos')).toBeInTheDocument();

    await userEvent.click(remove);
    expect(
      await screen.findByRole('button', { name: 'Salvar Gramado nos favoritos' })
    ).toBeInTheDocument();
    await waitFor(() => expect(calls).toEqual(['PUT gramado', 'DELETE gramado']));
    expect(await screen.findByText('Gramado saiu dos favoritos')).toBeInTheDocument();
  });

  it('avisa e volta o coração quando a API falha', async () => {
    startSession();
    server.use(
      http.get(apiUrl('/favorites/ids'), () =>
        HttpResponse.json({ destinationIds: [], touristSpotIds: [] })
      ),
      http.put(apiUrl('/favorites/destinations/:id'), () => new HttpResponse(null, { status: 500 }))
    );
    renderWithProviders(<FavoriteButton kind="destinations" id="gramado" name="Gramado" />);

    await userEvent.click(
      await screen.findByRole('button', { name: 'Salvar Gramado nos favoritos' })
    );

    expect(await screen.findByText(/Não deu para salvar nos favoritos/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Salvar Gramado nos favoritos' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });
});
