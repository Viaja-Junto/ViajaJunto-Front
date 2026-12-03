const ROUTES = {
  home: '/',
  trips: '/viagens',
  trip: '/viagens/:tripId',
  joinTrip: '/viagens/entrar',
  login: '/entrar',
  register: '/cadastro',
  /** Fixa no back (`AUTH_REDIRECT_URL`): volta do login com Google. */
  authCallback: '/auth/callback',
} as const;

/** Query string do link de convite com o código (`/viagens/entrar?codigo=…`). */
const INVITE_CODE_PARAM = 'codigo';

/** Query string com a rota para onde voltar depois do login. */
const REDIRECT_PARAM = 'voltar';

/** Caminho da página de uma viagem. */
function tripPath(tripId: string) {
  return ROUTES.trip.replace(':tripId', encodeURIComponent(tripId));
}

/** Link de convite completo, para mandar para a turma. */
function inviteLink(code: string, origin: string) {
  return `${origin}${ROUTES.joinTrip}?${INVITE_CODE_PARAM}=${encodeURIComponent(code)}`;
}

export { INVITE_CODE_PARAM, inviteLink, REDIRECT_PARAM, ROUTES, tripPath };
