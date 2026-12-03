import { MapPin } from 'lucide-react';
import { cn } from '@/utils/cn';

interface PlacePhotoProps {
  src: string | null;
  alt: string;
  className?: string;
}

/**
 * Foto do lugar (`photoUrl` da API). Sem foto: fundo surface-sunken com o ícone de local, no mesmo
 * tamanho. O substituto é decorativo, porque o nome do lugar sempre aparece em texto ao lado.
 */
const PlacePhoto = ({ src, alt, className }: PlacePhotoProps) => {
  if (!src) {
    return (
      <div
        aria-hidden
        className={cn('grid place-items-center bg-surface-sunken text-on-surface-muted', className)}
      >
        <MapPin size={22} strokeWidth={1.75} aria-hidden />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={cn('block bg-surface-sunken object-cover', className)}
    />
  );
};

export default PlacePhoto;
