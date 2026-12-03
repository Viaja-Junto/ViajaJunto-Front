import type { Destination } from '@/services/destinations/types';
import type { TouristSpot } from '@/services/touristSpots/types';

const MODERATION = {
  status: 'APPROVED',
  rejectionReason: null,
  createdBy: null,
  reviewedAt: '2026-11-01T12:00:00.000Z',
} as const;

function buildDestination(overrides: Partial<Destination> = {}): Destination {
  return {
    ...MODERATION,
    id: 'dest-1',
    name: 'Gramado',
    country: 'Brasil',
    countryCode: 'BR',
    category: 'CITY',
    description: null,
    latitude: -29.3746,
    longitude: -50.8764,
    photoUrl: 'https://fotos.exemplo/gramado.jpg',
    averageRating: 4.75,
    reviewCount: 12,
    createdAt: '2026-11-01T12:00:00.000Z',
    updatedAt: '2026-11-01T12:00:00.000Z',
    ...overrides,
  };
}

function buildTouristSpot(overrides: Partial<TouristSpot> = {}): TouristSpot {
  return {
    ...MODERATION,
    id: 'spot-1',
    name: 'Lago Negro',
    description: null,
    category: 'PARK',
    address: null,
    city: 'Gramado',
    state: 'RS',
    country: 'Brasil',
    countryCode: 'BR',
    latitude: -29.3916,
    longitude: -50.8714,
    photoUrl: null,
    averageRating: 5,
    reviewCount: 1,
    destinationId: 'dest-1',
    createdAt: '2026-11-01T12:00:00.000Z',
    updatedAt: '2026-11-01T12:00:00.000Z',
    ...overrides,
  };
}

export { buildDestination, buildTouristSpot };
