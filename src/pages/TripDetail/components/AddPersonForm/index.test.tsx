import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';
import AddPersonForm from '@/pages/TripDetail/components/AddPersonForm';
import { buildCurrentUser, buildPage, buildTripMember } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';

const BRUNO = buildCurrentUser({ id: 'bruno', name: 'Bruno Lima', email: 'bruno@x.com' });
const ANA = buildCurrentUser({ id: 'ana', name: 'Ana Souza', email: 'ana@x.com' });

function useApi() {
  const calls = { q: '' };
  server.use(
    http.get(apiUrl('/users'), ({ request }) => {
      calls.q = new URL(request.url).searchParams.get('q') ?? '';
      return HttpResponse.json(buildPage([ANA, BRUNO]));
    })
  );
  return calls;
}

function renderForm() {
  return renderWithProviders(<AddPersonForm tripId="trip-1" peopleIds={['ana']} />);
}

async function choose(name: string) {
  await userEvent.type(screen.getByRole('combobox', { name: 'Pessoa' }), 'li');
  await userEvent.click(await screen.findByRole('option', { name: new RegExp(name) }));
}

describe('AddPersonForm', () => {
  it('busca pelo nome, esconde quem já está na viagem e adiciona com o papel', async () => {
    const calls = useApi();
    let body: unknown = null;
    server.use(
      http.post(apiUrl('/trip-members'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(buildTripMember({ userId: 'bruno', permission: 'EDITOR' }), {
          status: 201,
        });
      })
    );
    renderForm();

    await userEvent.click(screen.getByRole('button', { name: 'Adicionar à viagem' }));
    expect(screen.getByRole('combobox', { name: 'Pessoa' })).toHaveAccessibleDescription(
      'Escolha alguém da lista.'
    );

    await userEvent.type(screen.getByRole('combobox', { name: 'Pessoa' }), 'li');
    expect(await screen.findByRole('option', { name: /Bruno Lima/ })).toHaveTextContent(
      'bruno@x.com'
    );
    expect(screen.queryByRole('option', { name: /Ana Souza/ })).not.toBeInTheDocument();
    expect(calls.q).toBe('li');

    await userEvent.click(screen.getByRole('option', { name: /Bruno Lima/ }));
    expect(screen.getByRole('combobox', { name: 'Pessoa' })).toHaveValue('Bruno Lima');
    await userEvent.click(screen.getByRole('combobox', { name: 'Papel' }));
    await userEvent.click(screen.getByRole('option', { name: 'Pode editar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar à viagem' }));

    expect(await screen.findByText('Bruno Lima já está na viagem.')).toBeInTheDocument();
    expect(body).toEqual({ tripId: 'trip-1', userId: 'bruno', permission: 'EDITOR' });
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'Pessoa' })).toHaveValue(''));
  });

  it('traduz o 409 de quem já está na viagem', async () => {
    useApi();
    server.use(http.post(apiUrl('/trip-members'), () => new HttpResponse(null, { status: 409 })));
    renderForm();

    await choose('Bruno Lima');
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar à viagem' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Essa pessoa já está na viagem.');
  });

  it('avisa quando ninguém é encontrado', async () => {
    server.use(http.get(apiUrl('/users'), () => HttpResponse.json(buildPage([]))));
    renderForm();

    await userEvent.type(screen.getByRole('combobox', { name: 'Pessoa' }), 'zz');
    expect(await screen.findByText('Ninguém encontrado com "zz".')).toBeInTheDocument();
  });
});
