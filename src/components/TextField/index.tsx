import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface TextFieldProps extends ComponentProps<'input'> {
  label: string;
  /** Erro de validação: aparece embaixo do campo e diz como corrigir. */
  error?: string;
  /** Orientação que fica embaixo do campo enquanto não há erro. */
  hint?: string;
  /** Ação dentro do campo, à direita (ex.: mostrar senha). */
  endSlot?: ReactNode;
}

/** Campo do DS (`input`): rótulo visível, 48px de altura e erro embaixo. Recebe o `register` do RHF. */
function TextField({ label, error, hint, endSlot, id, className, ...props }: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const message = error ?? hint;

  return (
    <div className={cn('flex flex-col gap-xs', className)}>
      <label htmlFor={inputId} className="text-on-surface type-label">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'h-12 w-full rounded-sm border border-transparent bg-surface px-3.5 text-on-surface transition-colors duration-(--vj-duration-fast) type-body placeholder:text-on-surface-muted hover:border-outline',
            error && 'border-error bg-error-container hover:border-error',
            endSlot && 'pr-12'
          )}
          {...props}
        />
        {endSlot && <div className="absolute inset-y-0 right-1 flex items-center">{endSlot}</div>}
      </div>
      {message && (
        <p
          id={messageId}
          className={cn('m-0 type-body-sm', error ? 'text-error' : 'text-on-surface-muted')}
        >
          {message}
        </p>
      )}
    </div>
  );
}

export default TextField;
