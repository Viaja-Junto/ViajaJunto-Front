import { NavLink } from 'react-router';
import Container from '@/components/Container';
import Logo from '@/components/Logo';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/utils/cn';

const NAV_ITEMS = [{ to: ROUTES.home, label: 'Descobrir' }];

function TopBar() {
  return (
    <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md backdrop-saturate-150">
      <Container className="flex h-17 items-center gap-lg">
        <Logo />
        <nav aria-label="Principal" className="flex gap-1 sm:ml-md">
          {NAV_ITEMS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                cn(
                  'rounded-full px-3.5 py-2.5 text-on-surface-muted no-underline transition-colors duration-(--vj-duration-fast) type-label hover:bg-surface-sunken hover:text-on-surface',
                  isActive &&
                    'bg-surface-raised text-on-surface shadow-card hover:bg-surface-raised'
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </Container>
    </header>
  );
}

export default TopBar;
