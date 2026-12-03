import { addDays, parseIsoDate, toIsoDate } from '@/utils/calendar';
import { formatMoney } from '@/utils/money';

/** Primeiro e último horário oferecidos, e o passo entre eles (minutos). */
const FIRST_TIME = 6 * 60;
const LAST_TIME = 23 * 60 + 30;
const TIME_STEP = 30;

/** Durações oferecidas, em minutos. */
const DURATION_OPTIONS = [30, 60, 90, 120, 180, 240, 360, 480];

const TIME_FORMAT = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
const DAY_FORMAT = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric' });
/** Dia da parada (data sem hora, em UTC). */
const STAY_DAY_FORMAT = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

function clean(label: string) {
  return label.replaceAll('.', '').replace(/,(?! )/g, ', ');
}

/** "18:00" no fuso de quem usa. */
function formatActivityTime(iso: string) {
  return TIME_FORMAT.format(new Date(iso));
}

/** "sex, 11" no fuso de quem usa (o mês já está nas datas da parada). */
function formatActivityDay(iso: string) {
  return clean(DAY_FORMAT.format(new Date(iso)));
}

/** "1h30", "2h" ou "45 min". */
function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (hours === 0) {
    return `${rest} min`;
  }

  return rest === 0 ? `${hours}h` : `${hours}h${String(rest).padStart(2, '0')}`;
}

/** "Grátis", "Sem preço" ou o valor na moeda da viagem. */
function formatActivityCost(cost: number | null, currency: string) {
  if (cost === null) {
    return 'Sem preço';
  }

  return cost === 0 ? 'Grátis' : formatMoney(cost, currency);
}

interface Option {
  value: string;
  label: string;
}

/** Dias da estadia na parada (chegada até saída), para escolher o dia da atividade. */
function stayDayOptions(arrival: string | null, departure: string | null): Option[] {
  if (!arrival || !departure) {
    return [];
  }

  const options: Option[] = [];
  const last = parseIsoDate(departure.slice(0, 10));

  for (let day = parseIsoDate(arrival.slice(0, 10)); day <= last; day = addDays(day, 1)) {
    options.push({ value: toIsoDate(day), label: clean(STAY_DAY_FORMAT.format(day)) });
  }

  return options;
}

/** Horários de meia em meia hora, das 6h às 23h30. */
function timeOptions(): Option[] {
  const options: Option[] = [];

  for (let minutes = FIRST_TIME; minutes <= LAST_TIME; minutes += TIME_STEP) {
    const value = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
    options.push({ value, label: value });
  }

  return options;
}

function durationOptions(): Option[] {
  return DURATION_OPTIONS.map((minutes) => ({
    value: String(minutes),
    label: formatDuration(minutes),
  }));
}

/** Dia e horário escolhidos (no fuso de quem usa) como ISO para a API. */
function toActivityDateTime(day: string, time: string) {
  return day && time ? new Date(`${day}T${time}:00`).toISOString() : undefined;
}

export {
  durationOptions,
  formatActivityCost,
  formatActivityDay,
  formatActivityTime,
  formatDuration,
  stayDayOptions,
  timeOptions,
  toActivityDateTime,
};
export type { Option };
