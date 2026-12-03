import { Heart } from 'lucide-react';
import { useFavoriteIds, useToggleFavorite } from '@/services/favorites/queries';
import type { FavoriteKind } from '@/services/favorites/types';
import { useIsAuthenticated } from '@/stores/useSessionStore';
import { toast, toastError } from '@/stores/useToastStore';
import { cn } from '@/utils/cn';

interface FavoriteButtonProps {
  kind: FavoriteKind;
  id: string;
  name: string;
  className?: string;
}

/**
 * Coração para salvar um destino ou ponto nos favoritos. Só aparece para quem entrou. Enquanto a
 * API responde, já mostra o estado novo; confirma com um toast (e volta, avisando, se der erro).
 */
function FavoriteButton({ kind, id, name, className }: FavoriteButtonProps) {
  const isAuthenticated = useIsAuthenticated();
  const ids = useFavoriteIds();
  const toggle = useToggleFavorite();

  if (!isAuthenticated || !ids.data) {
    return null;
  }

  const list = kind === 'destinations' ? ids.data.destinationIds : ids.data.touristSpotIds;
  const saved = list.includes(id);
  // O clique já vira o coração; a lista certa chega quando a API confirmar.
  const shown = toggle.isPending ? !saved : saved;

  return (
    <button
      type="button"
      aria-pressed={shown}
      aria-label={shown ? `Tirar ${name} dos favoritos` : `Salvar ${name} nos favoritos`}
      disabled={toggle.isPending}
      onClick={() =>
        toggle.mutate(
          { kind, id, saved },
          {
            onSuccess: () =>
              toast(saved ? `${name} saiu dos favoritos` : `${name} salvo nos favoritos`),
            onError: () =>
              toastError(
                saved
                  ? 'Não deu para tirar dos favoritos. Tente de novo.'
                  : 'Não deu para salvar nos favoritos. Tente de novo.'
              ),
          }
        )
      }
      className={cn(
        'relative z-10 flex size-10 cursor-pointer items-center justify-center rounded-full bg-surface-raised/90 text-on-surface backdrop-blur-md transition-transform duration-(--vj-duration-fast) active:scale-90 disabled:cursor-progress',
        className
      )}
    >
      <Heart
        size={18}
        strokeWidth={1.75}
        aria-hidden
        className={cn(
          'transition-colors duration-(--vj-duration-fast)',
          shown && 'fill-secondary text-secondary'
        )}
      />
    </button>
  );
}

export default FavoriteButton;
