import type { DestinationCategory } from '@/services/destinations/types';
import type { SpotCategory } from '@/services/touristSpots/types';

const DESTINATION_CATEGORY_LABEL: Record<DestinationCategory, string> = {
  CITY: 'Cidade',
  BEACH: 'Praia',
  NATURE: 'Natureza',
  CULTURAL: 'Cultural',
};

const SPOT_CATEGORY_LABEL: Record<SpotCategory, string> = {
  NATURE: 'Natureza',
  BEACH: 'Praia',
  PARK: 'Parque',
  MUSEUM: 'Museu',
  MONUMENT: 'Monumento',
  HISTORICAL: 'Histórico',
  ENTERTAINMENT: 'Entretenimento',
  OTHER: 'Outros',
};

export { DESTINATION_CATEGORY_LABEL, SPOT_CATEGORY_LABEL };
