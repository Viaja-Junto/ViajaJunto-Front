import { useId, type ComponentProps } from 'react';
import { ChevronDown } from 'lucide-react';
import { fieldClasses, fieldMessageClasses } from '@/components/TextField/styles';
import { cn } from '@/utils/cn';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps extends ComponentProps<'select'> {
  label: string;
  options: readonly SelectOption[];
  error?: string;
  hint?: string;
}

/** Lista de opções com o visual do campo do DS. Usa o `<select>` nativo (teclado e celular). */
function SelectField({ label, options, error, hint, id, className, ...props }: SelectFieldProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const messageId = `${selectId}-message`;
  const message = error ?? hint;

  return (
    <div className={cn('flex flex-col gap-xs', className)}>
      <label htmlFor={selectId} className="text-on-surface type-label">
        {label}
      </label>
      <div className="relative">
        <select
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={fieldClasses(Boolean(error), 'cursor-pointer appearance-none pr-10')}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={18}
          strokeWidth={1.75}
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-on-surface-muted"
        />
      </div>
      {message && (
        <p id={messageId} className={fieldMessageClasses(Boolean(error))}>
          {message}
        </p>
      )}
    </div>
  );
}

export default SelectField;
