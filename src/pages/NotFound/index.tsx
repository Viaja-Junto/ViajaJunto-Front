import { Link } from 'react-router';
import Container from '@/components/Container';
import { ROUTES } from '@/constants/routes';
import { pageTitle } from '@/utils/pageTitle';

function NotFound() {
  return (
    <Container className="flex flex-col items-start gap-md pt-3xl">
      <title>{pageTitle('Página não encontrada')}</title>
      <h1 className="m-0 type-headline-lg">Esta página não existe.</h1>
      <p className="m-0 text-on-surface-muted type-body-lg">
        O endereço pode ter mudado ou estar digitado errado.
      </p>
      <Link
        to={ROUTES.home}
        className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-on-primary no-underline type-label hover:bg-primary-hover"
      >
        Voltar para o início
      </Link>
    </Container>
  );
}

export default NotFound;
