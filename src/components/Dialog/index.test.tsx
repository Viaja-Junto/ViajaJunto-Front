import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Dialog from '@/components/Dialog';

describe('Dialog', () => {
  it('abre com título, descrição e conteúdo, e fecha no "Fechar"', async () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Dialog open onClose={onClose} title="Nova viagem" description="Dê um nome.">
        <p>Formulário</p>
      </Dialog>
    );

    const dialog = screen.getByRole('dialog', { name: 'Nova viagem' });
    expect(dialog).toHaveAccessibleDescription('Dê um nome.');
    expect(screen.getByText('Formulário')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(onClose).toHaveBeenCalled();

    rerender(
      <Dialog open={false} onClose={onClose} title="Nova viagem">
        <p>Formulário</p>
      </Dialog>
    );
    expect(screen.queryByText('Formulário')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
