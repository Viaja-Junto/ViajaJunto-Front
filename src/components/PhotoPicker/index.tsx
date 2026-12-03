import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { ImagePlus } from 'lucide-react';
import Button from '@/components/Button';

/** Tipos e tamanho que a API aceita para foto. */
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

interface PhotoPickerProps {
  label: string;
  value: File | null;
  onChange: (file: File | null) => void;
}

/** Foto opcional do lugar: escolhe, mostra a prévia e confere o tipo e o tamanho antes de enviar. */
function PhotoPicker({ label, value, onChange }: PhotoPickerProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // Libera a prévia ao sair da tela.
  useEffect(
    () => () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    },
    [preview]
  );

  function choose(file: File | null) {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setPreview(file ? URL.createObjectURL(file) : null);
    onChange(file);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    event.target.value = '';

    if (!file) {
      return;
    }

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Use uma foto JPEG, PNG ou WebP.');
      return;
    }

    if (file.size > MAX_BYTES) {
      setError('A foto passa de 5 MB. Escolha uma menor.');
      return;
    }

    setError(null);
    choose(file);
  }

  return (
    <div className="flex flex-col gap-xs">
      <label htmlFor={inputId} className="text-on-surface type-label">
        {label}
      </label>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        onChange={handleChange}
        className="sr-only"
      />
      <div className="flex flex-wrap items-center gap-md">
        {value && preview ? (
          <img
            src={preview}
            alt="Prévia da foto escolhida"
            className="size-24 rounded-md object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="flex size-24 items-center justify-center rounded-md bg-surface-sunken text-on-surface-muted"
          >
            <ImagePlus size={22} strokeWidth={1.75} />
          </span>
        )}
        <div className="flex flex-wrap gap-sm">
          <Button variant="soft" onClick={() => inputRef.current?.click()}>
            {value ? 'Trocar foto' : 'Escolher foto'}
          </Button>
          {value && (
            <Button variant="ghost" className="h-11 px-5" onClick={() => choose(null)}>
              Tirar foto
            </Button>
          )}
        </div>
      </div>
      <p
        className={error ? 'm-0 text-error type-body-sm' : 'm-0 text-on-surface-muted type-body-sm'}
      >
        {error ?? 'Opcional. JPEG, PNG ou WebP, até 5 MB.'}
      </p>
    </div>
  );
}

export default PhotoPicker;
