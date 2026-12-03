import { z } from 'zod';

/** Usada só fora da produção (dev e testes), para rodar sem `.env`. */
const LOCAL_API_URL = 'http://localhost:3000/api';

const envSchema = z.object({
  VITE_API_URL: z
    .url({ message: 'VITE_API_URL precisa ser uma URL, ex.: https://api.viajajunto.com/api' })
    .transform((url) => url.replace(/\/+$/, '')),
  /** O back responde 503 em /auth/google quando o Google não está configurado: aí o botão some. */
  VITE_GOOGLE_AUTH_ENABLED: z
    .stringbool({ error: 'VITE_GOOGLE_AUTH_ENABLED precisa ser true ou false' })
    .default(false),
  /**
   * Entrar colando um token de desenvolvimento (o back dos colegas só tem login com Google; sem as
   * credenciais, o token sai de `npm run auth:dev-token` no back). Ligado fora da produção.
   */
  VITE_DEV_TOKEN_LOGIN: z
    .stringbool({ error: 'VITE_DEV_TOKEN_LOGIN precisa ser true ou false' })
    .default(false),
});

type Env = z.infer<typeof envSchema>;

/** Valida as variáveis na carga do app: configuração errada quebra na hora, com a causa. */
function parseEnv(source: Record<string, unknown>, isProduction: boolean): Env {
  const result = envSchema.safeParse({
    VITE_API_URL: source.VITE_API_URL || (isProduction ? undefined : LOCAL_API_URL),
    VITE_GOOGLE_AUTH_ENABLED: source.VITE_GOOGLE_AUTH_ENABLED || undefined,
    VITE_DEV_TOKEN_LOGIN: source.VITE_DEV_TOKEN_LOGIN || (isProduction ? undefined : 'true'),
  });

  if (!result.success) {
    throw new Error(`Variáveis de ambiente inválidas:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
}

const env = parseEnv(import.meta.env, import.meta.env.PROD);

export { env, parseEnv };
