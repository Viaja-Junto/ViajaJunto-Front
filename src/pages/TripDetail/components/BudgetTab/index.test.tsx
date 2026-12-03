import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { describe, expect, it } from 'vitest';
import BudgetTab from '@/pages/TripDetail/components/BudgetTab';
import { buildBudgetSummary, buildPage, buildTrip } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';

const BUDGET = {
  id: 'budget-1',
  tripId: 'trip-1',
  totalValue: 3000,
  currency: 'BRL',
  createdAt: '2026-11-01T12:00:00.000Z',
};
const SUMMARY = buildBudgetSummary({
  totalValue: 3000,
  planned: 110,
  remaining: 2890,
  spent: 1440,
  remainingAfterSpent: 1560,
  unpricedActivities: 2,
  overBudget: true,
  byCategory: [
    { category: 'MUSEUM', planned: 30, spent: 0, count: 1 },
    { category: 'BEACH', planned: 0, spent: 0, count: 0 },
  ],
});

describe('BudgetTab', () => {
  it('sem orçamento, quem edita define o valor', async () => {
    let body: unknown = null;
    server.use(
      http.post(apiUrl('/budgets'), async ({ request }) => {
        body = await request.json();
        server.use(
          http.get(apiUrl('/budgets'), () => HttpResponse.json(buildPage([BUDGET]))),
          http.get(apiUrl('/trips/:id/budget/summary'), () => HttpResponse.json(SUMMARY))
        );
        return HttpResponse.json(BUDGET, { status: 201 });
      })
    );
    renderWithProviders(<BudgetTab trip={buildTrip()} />);

    const field = await screen.findByRole('textbox', { name: 'Quanto o grupo quer gastar' });
    await userEvent.click(screen.getByRole('button', { name: 'Definir orçamento' }));
    expect(field).toHaveAccessibleDescription('Informe quanto o grupo quer gastar.');

    await userEvent.type(field, '3000');
    await userEvent.click(screen.getByRole('button', { name: 'Definir orçamento' }));

    expect(await screen.findByText(/^R\$\s3\.000,00$/)).toBeInTheDocument();
    expect(body).toEqual({ tripId: 'trip-1', totalValue: 3000 });
  });

  it('mostra o resumo, os avisos e o consumo por categoria, e muda o valor', async () => {
    let body: unknown = null;
    server.use(
      http.get(apiUrl('/budgets'), () => HttpResponse.json(buildPage([BUDGET]))),
      http.get(apiUrl('/trips/:id/budget/summary'), () => HttpResponse.json(SUMMARY)),
      http.patch(apiUrl('/budgets/:id'), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ ...BUDGET, totalValue: 3500 });
      })
    );
    renderWithProviders(<BudgetTab trip={buildTrip()} />);

    expect(await screen.findByText(/^R\$\s3\.000,00$/)).toBeInTheDocument();
    expect(screen.getByText('O planejado já passou do orçamento.')).toBeInTheDocument();
    expect(screen.getByText('2 atividades ainda não têm custo previsto.')).toBeInTheDocument();
    expect(screen.getByText('Museu')).toBeInTheDocument();
    expect(screen.queryByText('Praia')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Mudar valor' }));
    const field = screen.getByRole('textbox', { name: 'Quanto o grupo quer gastar' });
    expect(field).toHaveValue('3000');
    await userEvent.clear(field);
    await userEvent.type(field, '3500,50');
    await userEvent.click(screen.getByRole('button', { name: 'Salvar orçamento' }));

    await waitFor(() => expect(body).toEqual({ totalValue: 3500.5 }));
  });

  it('quem só acompanha vê o resumo sem poder mudar', async () => {
    renderWithProviders(<BudgetTab trip={buildTrip({ role: 'VIEWER' })} />);

    expect(await screen.findByText('Ainda sem orçamento.')).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
});
