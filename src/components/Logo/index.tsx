import { Link } from 'react-router';
import { ROUTES } from '@/constants/routes';

function Logo() {
  return (
    <Link
      to={ROUTES.home}
      draggable={false}
      aria-label="ViajaJunto, página inicial"
      className="inline-flex items-center gap-2 rounded-full text-lg leading-none font-semibold tracking-headline-md text-on-surface no-underline"
    >
      <svg width="26" height="18" viewBox="0 0 26 18" aria-hidden="true">
        <path
          d="M3 14 C 8 2, 15 16, 23 4"
          fill="none"
          stroke="var(--vj-ink)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="3" cy="14" r="2.6" fill="var(--vj-accent)" />
        <circle cx="23" cy="4" r="2.6" fill="var(--vj-accent)" />
      </svg>
      {/* No celular só o símbolo, para caber a navegação; o nome fica no aria-label. */}
      <span className="hidden sm:inline">viajajunto</span>
    </Link>
  );
}

export default Logo;
