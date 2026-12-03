import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { Route, Routes, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';
import Suggest from '@/pages/Suggest';
import { buildDestination, buildPage, buildTouristSpot } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession } from '@/test/session';

function Landing() {
  const state: unknown = useLocation().state;
  return <p>{`Minhas sugestões ${JSON.stringify(state)}`}</p>;
}

function renderSuggest() {
  startSession();
  return renderWithProviders(
    <Routes>
      <Route path="/sugerir" element={<Suggest />} />
      <Route path="/minhas-sugestoes" element={<Landing />} />
    </Routes>,
    { route: '/sugerir' }
  );
}

/** Envio com foto (duas requisições) e busca com atraso: mais folga que o 1 s padrão. */
const SLOW_MS = 3000;

describe('Suggest', () => {
  it('sugere um destino e vai para "Minhas sugestões"', async () => {
    let body: unknown = null;
    server.use(
      http.post(apiUrl('/destinations'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(buildDestination({ id: 'novo', status: 'PENDING' }), {
          status: 201,
        });
      })
    );
    renderSuggest();

    await userEvent.click(screen.getByRole('button', { name: 'Enviar sugestão' }));
    expect(screen.getByRole('textbox', { name: 'Nome do destino' })).toHaveAccessibleDescription(
      /pelo menos 2 letras/
    );

    await userEvent.type(
      screen.getByRole('textbox', { name: 'Nome do destino' }),
      'Nova Petrópolis'
    );
    await userEvent.click(screen.getByRole('combobox', { name: 'Categoria' }));
    await userEvent.click(screen.getByRole('option', { name: 'Cultural' }));
    await userEvent.click(screen.getByRole('button', { name: 'Enviar sugestão' }));

    expect(await screen.findByText(/Minhas sugestões/)).toHaveTextContent('"photoFailed":false');
    expect(body).toEqual({ name: 'Nova Petrópolis', country: 'Brasil', category: 'CULTURAL' });
  });

  it('sugere um ponto ligado a um destino, mesmo se a foto falhar', async () => {
    URL.createObjectURL = () => 'blob:previa';
    URL.revokeObjectURL = () => {};
    let body: unknown = null;
    server.use(
      http.get(apiUrl('/destinations'), () =>
        HttpResponse.json(buildPage([buildDestination({ id: 'gramado' })]))
      ),
      http.post(apiUrl('/tourist-spots'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(buildTouristSpot({ id: 'novo' }), { status: 201 });
      }),
      http.put(apiUrl('/tourist-spots/:id/photo'), () => new HttpResponse(null, { status: 503 }))
    );
    renderSuggest();

    await userEvent.click(screen.getByRole('button', { name: 'Ponto turístico' }));
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Nome do ponto turístico' }),
      'Lago Negro'
    );
    await userEvent.type(screen.getByRole('combobox', { name: 'Fica em qual destino' }), 'Gra');
    // Busca com atraso de digitação: com a suíte inteira rodando, passa de 1 s.
    await userEvent.click(
      await screen.findByRole('option', { name: /Gramado/ }, { timeout: SLOW_MS })
    );
    expect(screen.getByRole('textbox', { name: 'Cidade' })).toHaveValue('Gramado');
    await userEvent.upload(
      screen.getByLabelText('Foto'),
      new File(['x'], 'lago.jpg', { type: 'image/jpeg' })
    );
    await userEvent.click(screen.getByRole('button', { name: 'Enviar sugestão' }));

    expect(await screen.findByText(/Minhas sugestões/, {}, { timeout: SLOW_MS })).toHaveTextContent(
      '"photoFailed":true'
    );
    await waitFor(() =>
      expect(body).toEqual({
        name: 'Lago Negro',
        destinationId: 'gramado',
        city: 'Gramado',
        country: 'Brasil',
      })
    );
  });

  it('mostra o erro da API', async () => {
    server.use(http.post(apiUrl('/destinations'), () => new HttpResponse(null, { status: 409 })));
    renderSuggest();

    await userEvent.type(screen.getByRole('textbox', { name: 'Nome do destino' }), 'Gramado');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar sugestão' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Isso já existe ou está em uso.');
  });
});
