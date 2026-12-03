import type { AccessToken, CurrentUser } from '@/services/auth/types';
import type { Destination } from '@/services/destinations/types';
import type { TripDestination, TripDestinationPage } from '@/services/tripDestinations/types';
import type { TripMember, TripMemberPage } from '@/services/tripMembers/types';
import type { TripActivity, TripActivityPage } from '@/services/tripActivities/types';
import type { BudgetSummary } from '@/services/budgets/types';
import type { ExpenseBalance, TripExpense } from '@/services/tripExpenses/types';
import type { Trip, TripPage } from '@/services/trips/types';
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

function buildCurrentUser(overrides: Partial<CurrentUser> = {}): CurrentUser {
  return {
    id: 'user-1',
    name: 'Ana Souza',
    email: 'ana@viajajunto.local',
    role: 'USER',
    createdAt: '2026-11-01T12:00:00.000Z',
    ...overrides,
  };
}

function buildAccessToken(overrides: Partial<AccessToken> = {}): AccessToken {
  return { accessToken: 'token-novo', tokenType: 'Bearer', expiresIn: 3600, ...overrides };
}

function buildTrip(overrides: Partial<Trip> = {}): Trip {
  return {
    id: 'trip-1',
    name: 'Férias no Sul',
    description: null,
    startDate: '2026-12-10T00:00:00.000Z',
    endDate: '2026-12-20T00:00:00.000Z',
    status: 'PLANNING',
    createdBy: 'user-1',
    currency: 'BRL',
    role: 'OWNER',
    createdAt: '2026-11-01T12:00:00.000Z',
    ...overrides,
  };
}

/** Página de GET /trips com as viagens dadas. */
function buildTripPage(trips: Trip[], meta: Partial<TripPage['meta']> = {}): TripPage {
  return {
    data: trips,
    meta: {
      page: 1,
      limit: 20,
      total: trips.length,
      totalPages: 1,
      hasNext: false,
      hasPrevious: false,
      ...meta,
    },
  };
}

function buildTripDestination(overrides: Partial<TripDestination> = {}): TripDestination {
  return {
    id: 'stop-1',
    tripId: 'trip-1',
    destinationId: 'dest-1',
    arrival: '2026-12-10T00:00:00.000Z',
    departure: '2026-12-14T00:00:00.000Z',
    description: null,
    order: 0,
    ...overrides,
  };
}

/** Página de GET /trip-destinations com as paradas dadas. */
function buildTripDestinationPage(stops: TripDestination[]): TripDestinationPage {
  return {
    data: stops,
    meta: {
      page: 1,
      limit: 100,
      total: stops.length,
      totalPages: 1,
      hasNext: false,
      hasPrevious: false,
    },
  };
}

function buildTripMember(overrides: Partial<TripMember> = {}): TripMember {
  return {
    id: 'member-1',
    tripId: 'trip-1',
    userId: 'user-2',
    permission: 'EDITOR',
    joinedAt: '2026-11-10T12:00:00.000Z',
    ...overrides,
  };
}

/** Página de GET /trip-members com os convidados dados. */
function buildTripMemberPage(members: TripMember[]): TripMemberPage {
  return {
    data: members,
    meta: {
      page: 1,
      limit: 100,
      total: members.length,
      totalPages: 1,
      hasNext: false,
      hasPrevious: false,
    },
  };
}

function buildTripActivity(overrides: Partial<TripActivity> = {}): TripActivity {
  return {
    id: 'activity-1',
    tripDestinationId: 'stop-1',
    touristSpotId: 'spot-1',
    dateTime: null,
    durationMinutes: null,
    expectedCost: null,
    status: 'PENDING',
    ...overrides,
  };
}

/** Página de GET /trip-activities com as atividades dadas. */
function buildTripActivityPage(activities: TripActivity[]): TripActivityPage {
  return {
    data: activities,
    meta: {
      page: 1,
      limit: 100,
      total: activities.length,
      totalPages: 1,
      hasNext: false,
      hasPrevious: false,
    },
  };
}

function buildBudgetSummary(overrides: Partial<BudgetSummary> = {}): BudgetSummary {
  return {
    currency: 'BRL',
    totalValue: null,
    planned: 0,
    remaining: null,
    overBudget: false,
    spent: 0,
    remainingAfterSpent: null,
    activityCount: 0,
    unpricedActivities: 0,
    byCategory: [],
    ...overrides,
  };
}

function buildTripExpense(overrides: Partial<TripExpense> = {}): TripExpense {
  return {
    id: 'expense-1',
    tripId: 'trip-1',
    payerId: 'user-1',
    amount: 100,
    description: 'Jantar',
    category: null,
    spentOn: null,
    splitType: 'EQUAL',
    shares: [{ userId: 'user-1', amount: 100 }],
    createdBy: 'user-1',
    createdAt: '2026-11-10T12:00:00.000Z',
    ...overrides,
  };
}

function buildExpenseBalance(overrides: Partial<ExpenseBalance> = {}): ExpenseBalance {
  return { currency: 'BRL', total: 0, balances: [], settlements: [], ...overrides };
}

/** Página paginada genérica (`{ data, meta }`) para os handlers. */
function buildPage<Item>(data: Item[]) {
  return {
    data,
    meta: {
      page: 1,
      limit: 100,
      total: data.length,
      totalPages: 1,
      hasNext: false,
      hasPrevious: false,
    },
  };
}

export {
  buildAccessToken,
  buildBudgetSummary,
  buildExpenseBalance,
  buildPage,
  buildTripExpense,
  buildCurrentUser,
  buildDestination,
  buildTouristSpot,
  buildTrip,
  buildTripActivity,
  buildTripActivityPage,
  buildTripDestination,
  buildTripDestinationPage,
  buildTripMember,
  buildTripMemberPage,
  buildTripPage,
};
