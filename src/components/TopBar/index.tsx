import { Link, NavLink, useLocation } from 'react-router';
import { Search } from 'lucide-react';
import { buttonClasses } from '@/components/Button/styles';
import Container from '@/components/Container';
import Logo from '@/components/Logo';
import NotificationBell from '@/components/TopBar/components/NotificationBell';
import UserMenu from '@/components/TopBar/components/UserMenu';
import { ROUTES } from '@/constants/routes';
import { useIsAuthenticated } from '@/stores/useSessionStore';
import { cn } from '@/utils/cn';

interface NavItem {
  to: string;
  label: string;
  className?: string;
}

const PUBLIC_NAV: NavItem[] = [{ to: ROUTES.home, label: 'Descobrir' }];
/**
 * Descobrir, Viagens, Favoritos: o Descobrir é a porta de entrada (decisão nossa; o DS dizia
 * Viagens primeiro). "Viagens" e "Favoritos" só aparecem para quem entrou.
 */
const SIGNED_IN_NAV: NavItem[] = [
  ...PUBLIC_NAV,
  { to: ROUTES.trips, label: 'Viagens' },
  // No celular fica no menu da conta, para caber o sino.
  { to: ROUTES.favorites, label: 'Favoritos', className: 'hidden sm:inline-flex' },
];

/** Telas em que o "Entrar" do topo seria repetido. */
const AUTH_PATHS: string[] = [ROUTES.login, ROUTES.register];

function TopBar() {
  const isAuthenticated = useIsAuthenticated();
  const { pathname } = useLocation();
  const showSignIn = !isAuthenticated && !AUTH_PATHS.includes(pathname);

  return (
    <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md backdrop-saturate-150">
      <Container className="flex h-17 items-center gap-md sm:gap-lg">
        <Logo />
        <nav aria-label="Principal" className="flex gap-1 sm:ml-md">
          {(isAuthenticated ? SIGNED_IN_NAV : PUBLIC_NAV).map(({ to, label, className }) => (
            <NavLink
              key={to}
              to={to}
              end
              draggable={false}
              className={({ isActive }) =>
                cn(
                  className,
                  'rounded-full px-2.5 py-2.5 text-on-surface-muted no-underline transition-colors duration-(--vj-duration-fast) type-label hover:bg-surface-sunken hover:text-on-surface sm:px-3.5',
                  isActive &&
                    'bg-surface-raised text-on-surface shadow-card hover:bg-surface-raised'
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-xs">
          <Link
            to={ROUTES.search}
            aria-label="Buscar lugares"
            draggable={false}
            className="flex size-10 items-center justify-center rounded-full text-on-surface-muted transition-colors duration-(--vj-duration-fast) hover:bg-surface-sunken hover:text-on-surface"
          >
            <Search size={20} strokeWidth={1.75} aria-hidden />
          </Link>
          {isAuthenticated && <NotificationBell />}
          {isAuthenticated && <UserMenu />}
          {showSignIn && (
            <Link to={ROUTES.login} className={buttonClasses('soft', 'h-10 px-4')}>
              Entrar
            </Link>
          )}
        </div>
      </Container>
    </header>
  );
}

export default TopBar;
