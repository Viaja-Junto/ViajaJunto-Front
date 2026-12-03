import { useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { DESTINATION_SEARCH_MIN, useDestinationSearch } from '@/services/destinations/queries';
import type { Destination } from '@/services/destinations/types';

/** Espera a pessoa parar de digitar antes de buscar. */
const SEARCH_DEBOUNCE_MS = 250;

interface UseDestinationComboboxOptions {
  value: Destination | null;
  onChange: (destination: Destination | null) => void;
}

/** "Gramado, Brasil": o que o campo mostra depois da escolha. */
function destinationLabel({ name, country }: Destination) {
  return `${name}, ${country}`;
}

/**
 * Busca enquanto digita, no padrão "combobox com lista" da WAI-ARIA: o foco fica no campo, as
 * setas marcam o resultado e o Enter escolhe. Digitar de novo desfaz a escolha.
 */
function useDestinationCombobox({ value, onChange }: UseDestinationComboboxOptions) {
  const [term, setTerm] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const debouncedTerm = useDebouncedValue(term, SEARCH_DEBOUNCE_MS);
  const search = useDestinationSearch(value ? '' : debouncedTerm);
  const results = search.data ?? [];
  const typedEnough = term.trim().length >= DESTINATION_SEARCH_MIN;
  const searching = term !== debouncedTerm || search.isFetching;

  function close() {
    setOpen(false);
  }

  function choose(index: number) {
    const destination = results[index];

    if (destination) {
      onChange(destination);
      setTerm('');
      close();
    }
  }

  function onInputChange(event: ChangeEvent<HTMLInputElement>) {
    if (value) {
      onChange(null);
    }

    setTerm(event.target.value);
    setActiveIndex(0);
    setOpen(true);
  }

  function move(delta: number) {
    setOpen(true);
    setActiveIndex((index) => Math.min(results.length - 1, Math.max(0, index + delta)));
  }

  const keys: Record<string, () => void> = {
    ArrowDown: () => move(1),
    ArrowUp: () => move(-1),
    Enter: () => choose(activeIndex),
  };

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const action = keys[event.key];
    const listShown = open && results.length > 0;

    // Enter com a lista aberta escolhe o resultado; sem ela, segue (envia o formulário).
    if (action && (listShown || event.key !== 'Enter')) {
      event.preventDefault();
      action();
    }
  }

  return {
    inputValue: value ? destinationLabel(value) : term,
    term,
    open: open && !value && typedEnough,
    results,
    searching,
    failed: search.isError,
    activeIndex,
    setActiveIndex,
    choose,
    close,
    onInputChange,
    onKeyDown,
  };
}

export { useDestinationCombobox };
