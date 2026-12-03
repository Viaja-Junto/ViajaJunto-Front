import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import GuestOnly from '@/components/GuestOnly';
import Login from '@/pages/Login';
import { useSessionStore } from '@/stores/useSessionStore';
import { buildAccessToken } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';

function renderLogin(route = '/entrar') {
  return renderWithProviders(
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/entrar" element={<Login />} />
      </Route>
      <Route path="/" element={<p>Home</p>} />
      <Route path="/viagens" element={<p>Minhas viagens</p>} />
      <Route path="/cadastro" element={<p>Cadastro</p>} />
    </Routes>,
    { route }
  );
}

async function fillAndSubmit(email: string, password: string) {
  await userEvent.type(screen.getByRole('textbox', { name: 'E-mail' }), email);
  await userEvent.type(screen.getByLabelText('Senha'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
}

describe('Login', () => {
  it('mostra o erro embaixo de cada campo sem chamar a API', async () => {
    renderLogin();

    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveAccessibleDescription(
      'Informe seu e-mail.'
    );
    expect(screen.getByLabelText('Senha')).toHaveAccessibleDescription('Informe sua senha.');
  });

  it('entra e volta para a rota de onde a pessoa veio', async () => {
    let body: unknown = null;
    server.use(
      http.post(apiUrl('/auth/login'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(buildAccessToken());
      })
    );
    renderLogin('/entrar?voltar=%2Fviagens');

    expect(screen.getByText('Entre para continuar de onde parou.')).toBeInTheDocument();
    await fillAndSubmit(' ana@viajajunto.local ', 'viaja-junto-demo');

    expect(await screen.findByText('Minhas viagens')).toBeInTheDocument();
    expect(body).toEqual({ email: 'ana@viajajunto.local', password: 'viaja-junto-demo' });
    expect(useSessionStore.getState().accessToken).toBe('token-novo');
  });

  it('explica e-mail ou senha errados', async () => {
    server.use(
      http.post(apiUrl('/auth/login'), () =>
        HttpResponse.json(
          { statusCode: 401, message: 'Invalid email or password', error: 'Unauthorized' },
          { status: 401 }
        )
      )
    );
    renderLogin();

    await fillAndSubmit('ana@viajajunto.local', 'errada');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'E-mail ou senha incorretos. Confira e tente de novo.'
    );
    expect(useSessionStore.getState().accessToken).toBeNull();
  });

  it('mostra os outros erros com a mensagem padrão', async () => {
    server.use(
      http.post(apiUrl('/auth/login'), () =>
        HttpResponse.json({ statusCode: 429, message: 'Too Many Requests' }, { status: 429 })
      )
    );
    renderLogin();

    await fillAndSubmit('ana@viajajunto.local', 'viaja-junto-demo');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Muitas tentativas. Tente de novo daqui a pouco.'
    );
  });

  it('mostra o loading no botão enquanto envia', async () => {
    server.use(http.post(apiUrl('/auth/login'), () => new Promise<never>(() => {})));
    renderLogin();

    await fillAndSubmit('ana@viajajunto.local', 'viaja-junto-demo');

    expect(screen.getByRole('button', { name: 'Entrar' })).toHaveAttribute('aria-busy', 'true');
  });

  it('só fala em "continuar" quando há para onde voltar', () => {
    renderLogin('/entrar?voltar=%2F');

    expect(screen.getByText('Para planejar as viagens com a turma.')).toBeInTheDocument();
  });

  it('leva a rota de volta para o cadastro', () => {
    renderLogin('/entrar?voltar=%2Fviagens');

    expect(screen.getByRole('link', { name: 'Criar conta' })).toHaveAttribute(
      'href',
      '/cadastro?voltar=%2Fviagens'
    );
  });

  it('tem "Voltar" para sair do login sem entrar', async () => {
    renderLogin();

    await userEvent.click(screen.getByRole('link', { name: 'Voltar' }));
    expect(await screen.findByText('Home')).toBeInTheDocument();
  });
});
