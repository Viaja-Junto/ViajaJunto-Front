import { useId, useRef, type FocusEvent } from 'react';
import { Search } from 'lucide-react';
import Popover from '@/components/Popover';
import { fieldClasses, fieldMessageClasses } from '@/components/TextField/styles';
import { useDestinationCombobox } from '@/pages/TripDetail/components/DestinationSearchField/hooks/useDestinationCombobox';
import type { Destination } from '@/services/destinations/types';
import { cn } from '@/utils/cn';

interface DestinationSearchFieldProps {
  label: string;
  value: Destination | null;
  onChange: (destination: Destination | null) => void;
  onBlur?: () => void;
  error?: string;
  hint?: string;
}

const STATUS_CLASSES = 'm-0 px-sm py-sm text-on-surface-muted type-body-sm';

/** Campo que busca destinos publicados pelo nome e mostra os resultados numa lista própria. */
function DestinationSearchField({
  label,
  value,
  onChange,
  onBlur,
  error,
  hint,
}: DestinationSearchFieldProps) {
  const inputId = useId();
  const listboxId = `${inputId}-listbox`;
  const messageId = `${inputId}-message`;
  const message = error ?? hint;
  const anchorRef = useRef<HTMLDivElement>(null);
  const combobox = useDestinationCombobox({ value, onChange });
  const showList = combobox.results.length > 0 && !combobox.searching;

  function optionId(index: number) {
    return `${listboxId}-${index}`;
  }

  function handleBlur() {
    combobox.close();
    onBlur?.();
  }

  // Com um destino escolhido, focar seleciona o texto: digitar já começa outra busca.
  function handleFocus(event: FocusEvent<HTMLInputElement>) {
    if (value) {
      event.target.select();
    }
  }

  function renderStatus() {
    if (combobox.searching) {
      return 'Buscando destinos…';
    }

    if (combobox.failed) {
      return 'Não foi possível buscar agora. Confira sua conexão e tente de novo.';
    }

    return `Nenhum destino encontrado com "${combobox.term.trim()}".`;
  }

  return (
    <div className="flex flex-col gap-xs">
      <label htmlFor={inputId} className="text-on-surface type-label">
        {label}
      </label>
      <div ref={anchorRef} className="relative">
        <input
          id={inputId}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={combobox.open}
          aria-controls={listboxId}
          aria-activedescendant={
            combobox.open && showList ? optionId(combobox.activeIndex) : undefined
          }
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          placeholder="Gramado, Porto Alegre…"
          value={combobox.inputValue}
          onChange={combobox.onInputChange}
          onKeyDown={combobox.onKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          className={fieldClasses(Boolean(error), 'pr-11')}
        />
        <Search
          size={18}
          strokeWidth={1.75}
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-on-surface-muted"
        />
      </div>
      <Popover open={combobox.open} onClose={combobox.close} anchorRef={anchorRef} matchAnchorWidth>
        {/* O foco fica no campo: o clique na lista não pode tirar o foco dele. */}
        <div
          id={listboxId}
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- lista de resultados do combobox (padrão WAI-ARIA); o <datalist> nativo não deixa estilizar.
          role="listbox"
          aria-label={`Resultados para ${label}`}
          onPointerDown={(event) => event.preventDefault()}
          className="flex max-h-72 flex-col overflow-y-auto"
        >
          {showList &&
            combobox.results.map((destination, index) => (
              <div
                key={destination.id}
                id={optionId(index)}
                // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- resultado do combobox.
                role="option"
                aria-selected={index === combobox.activeIndex}
                tabIndex={-1}
                onClick={() => combobox.choose(index)}
                onKeyDown={combobox.onKeyDown}
                onPointerMove={() => combobox.setActiveIndex(index)}
                className={cn(
                  'flex min-h-11 cursor-pointer flex-col justify-center rounded-sm px-sm py-xs',
                  index === combobox.activeIndex && 'bg-surface-sunken'
                )}
              >
                <span className="type-body">{destination.name}</span>
                <span className="text-on-surface-muted type-body-sm">{destination.country}</span>
              </div>
            ))}
        </div>
        {!showList && (
          <p aria-live="polite" className={STATUS_CLASSES}>
            {renderStatus()}
          </p>
        )}
      </Popover>
      {message && (
        <p id={messageId} className={fieldMessageClasses(Boolean(error))}>
          {message}
        </p>
      )}
    </div>
  );
}

export default DestinationSearchField;
