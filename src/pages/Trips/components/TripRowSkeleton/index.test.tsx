import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TRIP_ROW_CLASSES } from '@/pages/Trips/components/TripRow/styles';
import TripRowSkeleton from '@/pages/Trips/components/TripRowSkeleton';

describe('TripRowSkeleton', () => {
  it('usa o mesmo layout da TripRow', () => {
    const { container } = render(<TripRowSkeleton />);
    const root = container.firstElementChild;

    expect(root).toHaveClass(...TRIP_ROW_CLASSES.root.split(' '));
    expect(root?.firstElementChild).toHaveClass(...TRIP_ROW_CLASSES.content.split(' '));
    expect(root).toHaveAttribute('aria-hidden');
  });
});
