import { useId, useRef, useState } from 'react';
import Button from '@/components/Button';
import Calendar from '@/components/Calendar';
import DateTrigger from '@/components/DateTrigger';
import Popover from '@/components/Popover';

interface DateFieldProps {
  label: string;
  /** Dia em ISO (`2026-12-03`), ou vazio. */
  value: string;
  onChange: (value: string) => void;
  /** Chamado quando o calendário fecha (o RHF marca como "tocado"). */
  onBlur?: () => void;
  error?: string;
  hint?: string;
  placeholder?: string;
  /** Primeiro e último dia que podem ser escolhidos. */
  min?: string;
  max?: string;
  /** Mostra "Limpar data". Desligue quando a API não aceita apagar o dia depois de escolhido. */
  clearable?: boolean;
}

/** Um dia só, no mesmo calendário do campo de ida e volta. Escolher fecha e devolve o foco. */
function DateField({
  label,
  value,
  onChange,
  onBlur,
  error,
  hint,
  placeholder = 'Escolher data',
  min,
  max,
  clearable = true,
}: DateFieldProps) {
  const popoverId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  function close(returnFocus: boolean) {
    if (returnFocus) {
      triggerRef.current?.focus();
    }

    setOpen(false);
    onBlur?.();
  }

  function choose(day: string) {
    onChange(day);
    close(true);
  }

  return (
    <div>
      <DateTrigger
        ref={triggerRef}
        label={label}
        value={value}
        placeholder={placeholder}
        active={open}
        popoverId={popoverId}
        onClick={() => (open ? close(false) : setOpen(true))}
        error={error}
        hint={hint}
      />
      <Popover
        id={popoverId}
        open={open}
        onClose={(reason) => close(reason === 'escape')}
        anchorRef={triggerRef}
        className="flex flex-col p-sm"
      >
        {clearable && value && (
          <Button variant="ghost" className="self-end" onClick={() => choose('')}>
            Limpar data
          </Button>
        )}
        <Calendar
          range={{ start: value, end: value }}
          onSelect={choose}
          focusDate={value || max}
          min={min}
          max={max}
        />
      </Popover>
    </div>
  );
}

export default DateField;
