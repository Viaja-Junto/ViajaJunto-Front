import { useRef } from 'react';
import { Link } from 'react-router';
import { Search } from 'lucide-react';
import * as m from 'motion/react-m';
import { fade } from '@/animations/presets';
import { useTopBarSearch } from '@/components/TopBar/components/TopBarSearch/hooks/useTopBarSearch';
import { ROUTES } from '@/constants/routes';

const ICON_BUTTON_CLASSES =
  'flex size-10 cursor-pointer items-center justify-center rounded-full text-on-surface-muted transition-colors duration-(--vj-duration-fast) hover:bg-surface-sunken hover:text-on-surface';

/**
 * Lupa do topo. No celular leva para a tela de busca. Do notebook (1024px) para cima, abre o campo na própria
 * barra (clique ou "/"), e o Enter leva para a tela com o termo.
 */
function TopBarSearch() {
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { open, openSearch, term, setTerm, onSubmit, onKeyDown, onBlur } = useTopBarSearch({
    inputRef,
    buttonRef,
  });

  return (
    <>
      <Link
        to={ROUTES.search}
        aria-label="Buscar lugares"
        draggable={false}
        className={`${ICON_BUTTON_CLASSES} lg:hidden`}
      >
        <Search size={20} strokeWidth={1.75} aria-hidden />
      </Link>
      {open ? (
        <m.div variants={fade} initial="hidden" animate="visible" className="hidden lg:block">
          <search>
            <form onSubmit={onSubmit} className="relative">
              <Search
                size={18}
                strokeWidth={1.75}
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-on-surface-muted"
              />
              <input
                ref={inputRef}
                type="search"
                aria-label="Buscar lugares"
                placeholder="Buscar lugares"
                enterKeyHint="search"
                autoComplete="off"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                onKeyDown={onKeyDown}
                onBlur={onBlur}
                className="h-10 w-64 rounded-full bg-surface-raised pr-3.5 pl-10 text-on-surface outline-none type-body placeholder:text-on-surface-muted focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-search-cancel-button]:hidden"
              />
            </form>
          </search>
        </m.div>
      ) : (
        <button
          ref={buttonRef}
          type="button"
          aria-label="Buscar lugares"
          aria-keyshortcuts="/"
          onClick={openSearch}
          className={`${ICON_BUTTON_CLASSES} hidden lg:flex`}
        >
          <Search size={20} strokeWidth={1.75} aria-hidden />
        </button>
      )}
    </>
  );
}

export default TopBarSearch;
