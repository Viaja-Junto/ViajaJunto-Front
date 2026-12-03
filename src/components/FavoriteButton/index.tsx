import type { FavoriteKind } from '@/services/favorites/types';

interface FavoriteButtonProps {
  kind: FavoriteKind;
  id: string;
  name: string;
  className?: string;
}

/**
 * Coração para salvar nos favoritos. O back dos colegas (viaja-junto.server) não tem favoritos,
 * então o botão não aparece. Fica o componente, para voltar se o back ganhar a rota.
 */
function FavoriteButton(_props: FavoriteButtonProps) {
  return null;
}

export default FavoriteButton;
