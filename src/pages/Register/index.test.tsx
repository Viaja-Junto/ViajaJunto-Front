import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import GuestOnly from '@/components/GuestOnly';
import Register from '@/pages/Register';
import { useSessionStore } from '@/stores/useSessionStore';
import { buildAccessToken } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';

function renderRegister() {
  return renderWithProviders(
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/cadastro" element={<Register />} />
      </Route>
      <Route path="/" element={<p>Home</p>} />
    </Routes>,
    { route: '/cadastro' }
  );
}

async function fillAndSubmit(password = 'viaja-junto-2026') {
  await userEvent.type(screen.getByRole('textbox', { name: 'Nome' }), 'Ana Souza');
  await userEvent.type(screen.getByRole('textbox', { name: 'E-mail' }), 'ana@exemplo.com');
  await userEvent.type(screen.getByLabelText('Senha'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
}

describe('Register', () => {
  it('valida os limites do back antes de enviar', async () => {
    renderRegister();

    expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription('Entre 8 e 72 caracteres.');
    await fillAndSubmit('curta');

    expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription(
      'A senha precisa ter pelo menos 8 caracteres.'
    );
  });

  it('cria a conta e já entra', async () => {
    server.use(
      http.post(apiUrl('/auth/register'), () =>
        HttpResponse.json(buildAccessToken(), { status: 201 })
      )
    );
    renderRegister();

    await fillAndSubmit();

    expect(await screen.findByText('Home')).toBeInTheDocument();
    expect(useSessionStore.getState().accessToken).toBe('token-novo');
  });

  it('mostra o e-mail já usado no próprio campo', async () => {
    server.use(
      http.post(apiUrl('/auth/register'), () =>
        HttpResponse.json(
          { statusCode: 409, message: 'An account with this email already exists' },
          { status: 409 }
        )
      )
    );
    renderRegister();

    await fillAndSubmit();

    expect(
      await screen.findByText(
        'Já existe uma conta com este e-mail. Entre com ela ou use outro e-mail.'
      )
    ).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveFocus();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('mostra os outros erros no topo do formulário', async () => {
    server.use(http.post(apiUrl('/auth/register'), () => new HttpResponse(null, { status: 503 })));
    renderRegister();

    await fillAndSubmit();

    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor teve um problema/);
  });
});
