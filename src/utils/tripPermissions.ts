import type { TripRole } from '@/services/trips/types';

/** Dono e editor mexem no roteiro, nas atividades e no orçamento. Quem só lê (`VIEWER`) não. */
function canEditItinerary(role: TripRole) {
  return role !== 'VIEWER';
}

export { canEditItinerary };
