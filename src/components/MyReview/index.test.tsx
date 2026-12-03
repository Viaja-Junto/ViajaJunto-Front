import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MyReview from '@/components/MyReview';
import type { SpotReview } from '@/services/reviews/types';
import { buildCurrentUser, buildPage } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';
import { startSession } from '@/test/session';

const ME = buildCurrentUser();
const SPOT_REVIEW: SpotReview = {
  id: 'r1',
  userId: ME.id,
  touristSpotId: 'lago',
  rating: 4,
  comment: 'Bonito no fim da tarde.',
  visitedAt: null,
  createdAt: '2026-12-01T12:00:00.000Z',
  updatedAt: '2026-12-01T12:00:00.000Z',
};
const DESTINATION_REVIEW = {
  id: 'd1',
  userId: ME.id,
  destinationId: 'gramado',
  rating: 5,
  comment: null,
  createdAt: '2026-12-01T12:00:00.000Z',
};

function signIn() {
  startSession();
  server.use(http.get(apiUrl('/auth/me'), () => HttpResponse.json(ME)));
}

function renderSpot(createdBy: string | null = 'outra-pessoa') {
  return renderWithProviders(
    <MyReview target="spot" placeId="lago" placeName="Lago Negro" createdBy={createdBy} />,
    { route: '/pontos/lago' }
  );
}

function renderDestination() {
  return renderWithProviders(
    <MyReview target="destination" placeId="gramado" placeName="Gramado" />,
    { route: '/destinos/gramado' }
  );
}

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 3), toFake: ['Date'] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('MyReview', () => {
  it('sem login, leva para entrar e voltar ao lugar', () => {
    renderSpot();

    expect(screen.getByRole('link', { name: 'Entrar para avaliar' })).toHaveAttribute(
      'href',
      '/entrar?voltar=%2Fpontos%2Flago'
    );
  });

  it('avalia um ponto: exige a nota e manda nota e comentário', async () => {
    signIn();
    let saved: SpotReview | null = null;
    let body: unknown = null;
    server.use(
      http.get(apiUrl('/reviews'), () => HttpResponse.json(buildPage(saved ? [saved] : []))),
      http.post(apiUrl('/reviews'), async ({ request }) => {
        body = await request.json();
        saved = SPOT_REVIEW;
        return HttpResponse.json(SPOT_REVIEW, { status: 201 });
      })
    );
    renderSpot();

    await userEvent.click(await screen.findByRole('button', { name: 'Avaliar' }));
    const dialog = screen.getByRole('dialog', { name: 'Avaliar' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Publicar avaliação' }));
    expect(await within(dialog).findByText('Escolha de 1 a 5 estrelas.')).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole('radio', { name: '4 estrelas' }));
    await userEvent.type(
      within(dialog).getByRole('textbox', { name: 'Comentário' }),
      'Bonito no fim da tarde.'
    );
    await userEvent.click(within(dialog).getByRole('button', { name: 'Publicar avaliação' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(body).toEqual({ touristSpotId: 'lago', rating: 4, comment: 'Bonito no fim da tarde.' });
    expect(await screen.findByText('4 de 5 estrelas')).toBeInTheDocument();
    expect(screen.getByText('Bonito no fim da tarde.')).toBeInTheDocument();
  });

  it('edita a avaliação começando pelo que já estava, e apaga o comentário', async () => {
    signIn();
    let body: unknown = null;
    server.use(
      http.get(apiUrl('/reviews'), () => HttpResponse.json(buildPage([SPOT_REVIEW]))),
      http.patch(apiUrl('/reviews/:id'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(SPOT_REVIEW);
      })
    );
    renderSpot();

    await userEvent.click(await screen.findByRole('button', { name: 'Editar' }));
    const dialog = screen.getByRole('dialog', { name: 'Editar avaliação' });
    expect(within(dialog).getByRole('radio', { name: '4 estrelas' })).toBeChecked();
    const comment = within(dialog).getByRole('textbox', { name: 'Comentário' });
    expect(comment).toHaveValue('Bonito no fim da tarde.');

    await userEvent.clear(comment);
    await userEvent.click(within(dialog).getByRole('radio', { name: '2 estrelas' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar' }));

    await waitFor(() => expect(body).toEqual({ rating: 2, comment: '' }));
  });

  it('apaga a avaliação depois de confirmar', async () => {
    signIn();
    let deleted = false;
    server.use(
      http.get(apiUrl('/reviews'), () =>
        HttpResponse.json(buildPage(deleted ? [] : [SPOT_REVIEW]))
      ),
      http.delete(apiUrl('/reviews/:id'), () => {
        deleted = true;
        return new HttpResponse(null, { status: 204 });
      })
    );
    renderSpot();

    await userEvent.click(await screen.findByRole('button', { name: 'Apagar' }));
    const dialog = screen.getByRole('dialog', { name: 'Apagar avaliação' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Apagar avaliação' }));

    expect(await screen.findByRole('button', { name: 'Avaliar' })).toBeInTheDocument();
    expect(deleted).toBe(true);
  });

  it('mostra o erro ao apagar e fecha no "Cancelar"', async () => {
    signIn();
    server.use(
      http.get(apiUrl('/reviews'), () => HttpResponse.json(buildPage([SPOT_REVIEW]))),
      http.delete(apiUrl('/reviews/:id'), () => new HttpResponse(null, { status: 500 }))
    );
    renderSpot();

    await userEvent.click(await screen.findByRole('button', { name: 'Apagar' }));
    const dialog = screen.getByRole('dialog', { name: 'Apagar avaliação' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Apagar avaliação' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/servidor teve um problema/);

    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('não convida quem cadastrou o ponto', async () => {
    signIn();
    server.use(http.get(apiUrl('/reviews'), () => HttpResponse.json(buildPage([]))));
    renderSpot(ME.id);

    expect(await screen.findByText(/Você cadastrou este ponto/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Avaliar' })).not.toBeInTheDocument();
  });

  it('traduz o 409 do ponto já avaliado', async () => {
    signIn();
    server.use(
      http.get(apiUrl('/reviews'), () => HttpResponse.json(buildPage([]))),
      http.post(apiUrl('/reviews'), () => new HttpResponse(null, { status: 409 }))
    );
    renderSpot();

    await userEvent.click(await screen.findByRole('button', { name: 'Avaliar' }));
    const dialog = screen.getByRole('dialog', { name: 'Avaliar' });
    await userEvent.click(within(dialog).getByRole('radio', { name: '5 estrelas' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Publicar avaliação' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/já avaliou este ponto/);
  });

  it('no destino, acha a própria avaliação na lista', async () => {
    signIn();
    server.use(
      http.get(apiUrl('/destination-reviews'), () =>
        HttpResponse.json(
          buildPage([{ ...DESTINATION_REVIEW, id: 'd0', userId: 'outra' }, DESTINATION_REVIEW])
        )
      )
    );
    renderDestination();

    expect(await screen.findByText('5 de 5 estrelas')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Editar' })).toBeInTheDocument();
  });

  it('no destino, explica o 403 de quem não concluiu viagem até lá', async () => {
    signIn();
    let body: unknown = null;
    server.use(
      http.get(apiUrl('/destination-reviews'), () => HttpResponse.json(buildPage([]))),
      http.post(apiUrl('/destination-reviews'), async ({ request }) => {
        body = await request.json();
        return new HttpResponse(null, { status: 403 });
      })
    );
    renderDestination();

    await userEvent.click(await screen.findByRole('button', { name: 'Avaliar' }));
    const dialog = screen.getByRole('dialog', { name: 'Avaliar' });
    await userEvent.click(within(dialog).getByRole('radio', { name: '3 estrelas' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Publicar avaliação' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      /Só quem concluiu uma viagem/
    );
    expect(body).toEqual({ destinationId: 'gramado', rating: 3 });
  });

  it('mostra o erro de carregamento com "Tentar de novo"', async () => {
    signIn();
    server.use(
      http.get(apiUrl('/destination-reviews'), () => new HttpResponse(null, { status: 500 }))
    );
    renderDestination();

    expect(await screen.findByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
  });
});

describe('MyReview: dia da visita', () => {
  it('no ponto, manda o dia escolhido e mostra na avaliação', async () => {
    signIn();
    let saved: SpotReview | null = null;
    let body: unknown = null;
    server.use(
      http.get(apiUrl('/reviews'), () => HttpResponse.json(buildPage(saved ? [saved] : []))),
      http.post(apiUrl('/reviews'), async ({ request }) => {
        body = await request.json();
        saved = { ...SPOT_REVIEW, visitedAt: '2026-11-20' };
        return HttpResponse.json(saved, { status: 201 });
      })
    );
    renderSpot();

    await userEvent.click(await screen.findByRole('button', { name: 'Avaliar' }));
    const dialog = screen.getByRole('dialog', { name: 'Avaliar' });
    await userEvent.click(within(dialog).getByRole('radio', { name: '5 estrelas' }));
    await userEvent.click(within(dialog).getByRole('button', { name: /^Quando você foi/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Mês anterior' }));
    await userEvent.click(screen.getByRole('button', { name: /, 20 de novembro/ }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Publicar avaliação' }));

    await waitFor(() =>
      expect(body).toEqual({ touristSpotId: 'lago', rating: 5, visitedAt: '2026-11-20' })
    );
    expect(await screen.findByText('Visitou em 20 nov 2026')).toBeInTheDocument();
  });

  it('na edição, o dia já escolhido não pode ser apagado', async () => {
    signIn();
    server.use(
      http.get(apiUrl('/reviews'), () =>
        HttpResponse.json(buildPage([{ ...SPOT_REVIEW, visitedAt: '2026-11-20' }]))
      )
    );
    renderSpot();

    await userEvent.click(await screen.findByRole('button', { name: 'Editar' }));
    const dialog = screen.getByRole('dialog', { name: 'Editar avaliação' });
    await userEvent.click(within(dialog).getByRole('button', { name: /^Quando você foi/ }));
    expect(screen.queryByRole('button', { name: 'Limpar data' })).not.toBeInTheDocument();
  });

  it('no destino, não pergunta o dia', async () => {
    signIn();
    server.use(http.get(apiUrl('/destination-reviews'), () => HttpResponse.json(buildPage([]))));
    renderDestination();

    await userEvent.click(await screen.findByRole('button', { name: 'Avaliar' }));
    expect(
      within(screen.getByRole('dialog')).queryByRole('button', { name: /^Quando você foi/ })
    ).not.toBeInTheDocument();
  });
});
