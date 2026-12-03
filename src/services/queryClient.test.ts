import { describe, expect, it } from 'vitest';
import { ApiError } from '@/services/api';
import { shouldRetry } from '@/services/queryClient';

describe('shouldRetry', () => {
  it('não repete erro 4xx', () => {
    expect(shouldRetry(0, new ApiError(404, [], null))).toBe(false);
  });

  it('repete uma vez erro 5xx e falha de rede', () => {
    expect(shouldRetry(0, new ApiError(503, [], null))).toBe(true);
    expect(shouldRetry(0, new TypeError('Failed to fetch'))).toBe(true);
    expect(shouldRetry(1, new TypeError('Failed to fetch'))).toBe(false);
  });
});
