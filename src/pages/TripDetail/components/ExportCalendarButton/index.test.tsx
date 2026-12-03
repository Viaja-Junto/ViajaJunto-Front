import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ExportCalendarButton from '@/pages/TripDetail/components/ExportCalendarButton';
import { calendarFileName } from '@/utils/download';
import { buildTrip } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';
import { apiUrl, server } from '@/test/server';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ExportCalendarButton', () => {
  it('monta o nome do arquivo a partir da viagem', () => {
    expect(calendarFileName('Férias no Sul')).toBe('ferias-no-sul.ics');
    expect(calendarFileName('!!!')).toBe('viagem.ics');
  });

  it('baixa a agenda da viagem como arquivo', async () => {
    server.use(
      http.get(
        apiUrl('/trips/:id/calendar.ics'),
        () =>
          new HttpResponse('BEGIN:VCALENDAR\nEND:VCALENDAR', {
            headers: { 'Content-Type': 'text/calendar' },
          })
      )
    );
    URL.createObjectURL = () => 'blob:agenda';
    URL.revokeObjectURL = () => {};
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      expect(this.download).toBe('ferias-no-sul.ics');
    });
    renderWithProviders(<ExportCalendarButton trip={buildTrip()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Adicionar à agenda' }));
    await waitFor(() => expect(click).toHaveBeenCalledOnce());
  });

  it('avisa quando não consegue baixar', async () => {
    server.use(
      http.get(apiUrl('/trips/:id/calendar.ics'), () => new HttpResponse(null, { status: 500 }))
    );
    renderWithProviders(<ExportCalendarButton trip={buildTrip()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Adicionar à agenda' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/servidor teve um problema/);
  });
});
