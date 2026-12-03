import { describe, expect, it } from 'vitest';
import { createTripBodySchema } from '@/services/trips/schemas';

describe('createTripBodySchema', () => {
  it('limpa o nome, tira datas vazias e usa BRL por padrão', () => {
    expect(createTripBodySchema.parse({ name: '  Férias  ', startDate: '', endDate: '' })).toEqual({
      name: 'Férias',
      currency: 'BRL',
    });
  });

  it('aceita datas no formato do input', () => {
    expect(
      createTripBodySchema.parse({
        name: 'Férias',
        startDate: '2026-12-10',
        endDate: '2026-12-20',
        currency: 'USD',
      })
    ).toEqual({ name: 'Férias', startDate: '2026-12-10', endDate: '2026-12-20', currency: 'USD' });
  });

  it('recusa volta antes da ida, no campo da volta', () => {
    const result = createTripBodySchema.safeParse({
      name: 'Férias',
      startDate: '2026-12-20',
      endDate: '2026-12-10',
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({
      path: ['endDate'],
      message: 'A volta não pode ser antes da ida.',
    });
  });

  it('pede um nome de pelo menos 2 letras', () => {
    const result = createTripBodySchema.safeParse({ name: ' a ', startDate: '', endDate: '' });

    expect(result.error?.issues[0]?.message).toMatch(/pelo menos 2 letras/);
  });
});
