import { describe, expect, it } from 'vitest';
import { buildDestination, buildTripDestination } from '@/test/fixtures';
import { buildTripCovers } from '@/utils/tripCovers';

const DESTINATIONS = new Map(
  [
    buildDestination({ id: 'poa', name: 'Porto Alegre', photoUrl: 'https://fotos/poa.jpg' }),
    buildDestination({ id: 'gramado', name: 'Gramado', photoUrl: 'https://fotos/gramado.jpg' }),
    buildDestination({ id: 'canela', name: 'Canela', photoUrl: null }),
    buildDestination({ id: 'rio', name: 'Rio de Janeiro', photoUrl: 'https://fotos/rio.jpg' }),
    buildDestination({ id: 'ssa', name: 'Salvador', photoUrl: 'https://fotos/ssa.jpg' }),
  ].map((destination) => [destination.id, destination])
);

describe('buildTripCovers', () => {
  it('agrupa as paradas por viagem, na ordem, com a rota e até 3 fotos', () => {
    const covers = buildTripCovers(
      [
        buildTripDestination({ tripId: 'sul', destinationId: 'poa' }),
        buildTripDestination({ tripId: 'rio', destinationId: 'rio' }),
        buildTripDestination({ tripId: 'sul', destinationId: 'gramado' }),
        buildTripDestination({ tripId: 'sul', destinationId: 'canela' }),
        buildTripDestination({ tripId: 'sul', destinationId: 'rio' }),
        buildTripDestination({ tripId: 'sul', destinationId: 'ssa' }),
      ],
      DESTINATIONS
    );

    expect(covers.get('sul')).toEqual({
      route: ['Porto Alegre', 'Gramado', 'Canela', 'Rio de Janeiro', 'Salvador'],
      photos: ['https://fotos/poa.jpg', 'https://fotos/gramado.jpg', 'https://fotos/rio.jpg'],
    });
    expect(covers.get('rio')).toEqual({
      route: ['Rio de Janeiro'],
      photos: ['https://fotos/rio.jpg'],
    });
    expect(covers.has('vazia')).toBe(false);
  });

  it('deixa de fora a parada cujo destino não chegou', () => {
    const covers = buildTripCovers(
      [buildTripDestination({ tripId: 'sul', destinationId: 'carregando' })],
      DESTINATIONS
    );

    expect(covers.size).toBe(0);
  });
});
