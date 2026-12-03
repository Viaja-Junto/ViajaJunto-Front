import { cn } from '@/utils/cn';

const TAB_CLASSES =
  'flex h-9.5 items-center rounded-full px-4 whitespace-nowrap no-underline type-label sm:px-4.5';

/** Seções que ainda não existem: aparecem desabilitadas, avisando que vêm aí. */
const UPCOMING = ['Despesas', 'Orçamento', 'Pessoas'];

/**
 * Abas da viagem (DS `tabs`), fixas embaixo do topo ao rolar. Por enquanto só o Roteiro existe;
 * as outras seções entram quando forem feitas.
 */
function TripTabs() {
  return (
    <nav
      aria-label="Seções da viagem"
      className="sticky top-17 z-20 -mx-margin-mobile [scrollbar-width:none] overflow-x-auto bg-surface px-margin-mobile py-md sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      <ul className="m-0 inline-flex list-none gap-0.5 rounded-full bg-surface-sunken p-1">
        <li>
          <a
            href="#roteiro"
            aria-current="page"
            draggable={false}
            className={cn(TAB_CLASSES, 'bg-surface-raised text-on-surface')}
          >
            Roteiro
          </a>
        </li>
        {UPCOMING.map((label) => (
          <li key={label}>
            <span
              aria-disabled="true"
              title="Em breve"
              className={cn(TAB_CLASSES, 'cursor-not-allowed text-on-surface-muted opacity-45')}
            >
              {label}
              <span className="sr-only">, em breve</span>
            </span>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default TripTabs;
