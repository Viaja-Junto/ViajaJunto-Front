import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import {
  addDays,
  addMonths,
  getMonthWeeks,
  parseIsoDate,
  startOfMonth,
  toIsoDate,
  todayIsoDate,
} from '@/utils/calendar';

interface UseCalendarOptions {
  /** Dia com o foco ao abrir (`AAAA-MM-DD`). Sem ele, hoje. */
  focusDate?: string;
  /** Primeiro dia que pode ser escolhido. */
  min?: string;
  /** Tabela dos dias: o foco do teclado vai para o botão do dia dentro dela. */
  gridRef: RefObject<HTMLTableElement | null>;
}

/** Teclas do calendário (padrão "date picker dialog" da WAI-ARIA) e o dia para onde levam. */
const KEY_STEPS: Record<string, (date: Date) => Date> = {
  ArrowLeft: (date) => addDays(date, -1),
  ArrowRight: (date) => addDays(date, 1),
  ArrowUp: (date) => addDays(date, -7),
  ArrowDown: (date) => addDays(date, 7),
  Home: (date) => addDays(date, -date.getUTCDay()),
  End: (date) => addDays(date, 6 - date.getUTCDay()),
  PageUp: (date) => addMonths(date, -1),
  PageDown: (date) => addMonths(date, 1),
};

function latest(date: Date, min: Date | null) {
  return min && date < min ? min : date;
}

/**
 * Mês à mostra e dia com foco (o único com `tabIndex=0`). O mês sempre é o do dia com foco:
 * trocar de mês leva o foco junto.
 */
function useCalendar({ focusDate, min, gridRef }: UseCalendarOptions) {
  const minDate = min ? parseIsoDate(min) : null;
  const [focused, setFocused] = useState(() =>
    latest(parseIsoDate(focusDate || todayIsoDate()), minDate)
  );
  // Ao abrir e ao andar pelo teclado, o foco vai para o dia; nos botões de mês, fica neles.
  const shouldFocusDay = useRef(true);
  const focusedIso = toIsoDate(focused);

  useEffect(() => {
    if (shouldFocusDay.current) {
      gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focusedIso}"]`)?.focus();
    }
  }, [focusedIso, gridRef]);

  function isDisabled(date: Date) {
    return minDate !== null && date < minDate;
  }

  const canGoBack = !minDate || startOfMonth(focused) > startOfMonth(minDate);

  function goToMonth(delta: number) {
    shouldFocusDay.current = false;
    setFocused(latest(addMonths(focused, delta), minDate));
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const step = KEY_STEPS[event.key];

    if (!step) {
      return;
    }

    event.preventDefault();
    const next = step(focused);

    if (!isDisabled(next)) {
      shouldFocusDay.current = true;
      setFocused(next);
    }
  }

  return {
    month: focused,
    weeks: getMonthWeeks(focused),
    focusedIso,
    today: todayIsoDate(),
    isDisabled,
    canGoBack,
    previousMonth: () => goToMonth(-1),
    nextMonth: () => goToMonth(1),
    onKeyDown,
  };
}

export { useCalendar };
