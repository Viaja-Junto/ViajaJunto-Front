import { describe, expect, it } from 'vitest';
import { canEditItinerary } from '@/utils/tripPermissions';

describe('canEditItinerary', () => {
  it('libera dono e editor e barra quem só lê', () => {
    expect(canEditItinerary('OWNER')).toBe(true);
    expect(canEditItinerary('EDITOR')).toBe(true);
    expect(canEditItinerary('VIEWER')).toBe(false);
  });
});
