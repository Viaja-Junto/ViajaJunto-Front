import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import SelectField from '@/components/SelectField';

const OPTIONS = [
  { value: 'BRL', label: 'Real' },
  { value: 'USD', label: 'Dólar' },
];

describe('SelectField', () => {
  it('liga o rótulo e a orientação e troca a opção', async () => {
    render(<SelectField label="Moeda" options={OPTIONS} hint="Moeda da viagem." />);
    const select = screen.getByRole('combobox', { name: 'Moeda' });

    expect(select).toHaveAccessibleDescription('Moeda da viagem.');
    await userEvent.selectOptions(select, 'USD');
    expect(select).toHaveValue('USD');
  });

  it('mostra o erro no lugar da orientação', () => {
    render(<SelectField label="Moeda" options={OPTIONS} hint="Orientação" error="Escolha uma." />);

    const select = screen.getByRole('combobox', { name: 'Moeda' });
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(select).toHaveAccessibleDescription('Escolha uma.');
  });

  it('não descreve o campo sem orientação', () => {
    render(<SelectField label="Moeda" options={OPTIONS} />);

    expect(screen.getByRole('combobox', { name: 'Moeda' })).not.toHaveAttribute('aria-describedby');
  });
});
