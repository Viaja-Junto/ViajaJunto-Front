import { describe, expect, it } from 'vitest';
import { buildDestination, buildTripDestination } from '@/test/fixtures';
import { buildItinerary } from '@/utils/itinerary';
import { getGalleryPhotos } from '@/utils/tripGallery';

const DESTINATIONS = new Map(
  [
    buildDestination({ id: 'poa', name: 'Porto Alegre', photoUrl: 'https://fotos/poa.jpg' }),
    buildDestination({ id: 'sem-foto', name: 'Canela', photoUrl: null }),
    buildDestination({ id: 'gramado', name: 'Gramado', photoUrl: 'https://fotos/gramado.jpg' }),
    buildDestination({ id: 'rio', name: 'Rio de Janeiro', photoUrl: 'https://fotos/rio.jpg' }),
    buildDestination({ id: 'ssa', name: 'Salvador', photoUrl: 'https://fotos/ssa.jpg' }),
  ].map((destination) => [destination.id, destination])
);

describe('getGalleryPhotos', () => {
  it('usa os destinos com foto, na ordem, sem repetir e até 3', () => {
    const itinerary = buildItinerary(
      ['poa', 'sem-foto', 'gramado', 'poa', 'rio', 'ssa'].map((destinationId, index) =>
        buildTripDestination({ id: `s${index}`, destinationId })
      ),
      DESTINATIONS
    );

    expect(getGalleryPhotos(itinerary)).toEqual([
      { id: 'poa', name: 'Porto Alegre', photoUrl: 'https://fotos/poa.jpg' },
      { id: 'gramado', name: 'Gramado', photoUrl: 'https://fotos/gramado.jpg' },
      { id: 'rio', name: 'Rio de Janeiro', photoUrl: 'https://fotos/rio.jpg' },
    ]);
  });
});
