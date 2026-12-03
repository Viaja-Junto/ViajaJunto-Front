const ROUTES = {
  home: '/',
  trips: '/viagens',
  login: '/entrar',
  register: '/cadastro',
  /** Fixa no back (`AUTH_REDIRECT_URL`): volta do login com Google. */
  authCallback: '/auth/callback',
} as const;

/** Query string com a rota para onde voltar depois do login. */
const REDIRECT_PARAM = 'voltar';

export { REDIRECT_PARAM, ROUTES };
