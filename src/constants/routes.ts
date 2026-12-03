const ROUTES = {
  home: '/',
  trips: '/viagens',
  trip: '/viagens/:tripId',
  login: '/entrar',
  register: '/cadastro',
  /** Fixa no back (`AUTH_REDIRECT_URL`): volta do login com Google. */
  authCallback: '/auth/callback',
} as const;

/** Query string com a rota para onde voltar depois do login. */
const REDIRECT_PARAM = 'voltar';

/** Caminho da página de uma viagem. */
function tripPath(tripId: string) {
  return ROUTES.trip.replace(':tripId', encodeURIComponent(tripId));
}

export { REDIRECT_PARAM, ROUTES, tripPath };
