import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DateField from '@/components/DateField';

function Harness({ initial = '', clearable }: { initial?: string; clearable?: boolean }) {
  const [value, setValue] = useState(initial);
  return (
    <DateField
      label="Quando você foi"
      value={value}
      onChange={setValue}
      max="2026-12-03"
      clearable={clearable}
    />
  );
}

function trigger() {
  return screen.getByRole('button', { name: /^Quando você foi/ });
}

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 3), toFake: ['Date'] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('DateField', () => {
  it('escolhe um dia, fecha e devolve o foco', async () => {
    render(<Harness />);

    expect(trigger()).toHaveTextContent('Escolher data');
    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole('button', { name: /, 1 de dezembro/ }));

    expect(trigger()).toHaveTextContent('1 dez 2026');
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(trigger()).toHaveFocus();
  });

  it('não deixa escolher depois do máximo', async () => {
    render(<Harness />);

    await userEvent.click(trigger());
    expect(screen.getByRole('button', { name: /, 4 de dezembro/ })).toBeDisabled();
  });

  it('limpa a data, a não ser que não possa', async () => {
    const { unmount } = render(<Harness initial="2026-11-20" />);
    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole('button', { name: 'Limpar data' }));
    expect(trigger()).toHaveTextContent('Escolher data');
    unmount();

    render(<Harness initial="2026-11-20" clearable={false} />);
    await userEvent.click(trigger());
    expect(screen.queryByRole('button', { name: 'Limpar data' })).not.toBeInTheDocument();
  });
});
