import { MemoryRouter } from 'react-router';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import DestinationCard from '@/pages/Home/components/DestinationCard';
import DestinationCardSkeleton from '@/pages/Home/components/DestinationCardSkeleton';
import { buildDestination } from '@/test/fixtures';

describe('DestinationCardSkeleton', () => {
  it('usa o mesmo layout do cartão carregado', () => {
    const skeleton = render(<DestinationCardSkeleton />).container.firstElementChild;
    const card = render(
      <MemoryRouter>
        <DestinationCard destination={buildDestination()} />
      </MemoryRouter>
    ).container.firstElementChild;

    expect(skeleton?.className).toBe(card?.className);
    expect(skeleton?.children[0]?.className).toBe(card?.children[0]?.className);
    expect(skeleton?.children[1]?.className).toBe(card?.children[1]?.className);
  });

  it('tem as linhas de nome, país e nota com a tipografia do cartão', () => {
    const { container } = render(<DestinationCardSkeleton />);

    expect(container.querySelector('.type-title')).toBeInTheDocument();
    expect(container.querySelector('.type-body-sm')).toBeInTheDocument();
    expect(container.querySelector('.type-number')).toBeInTheDocument();
  });
});
