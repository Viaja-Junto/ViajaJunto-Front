import { z } from 'zod';

/** Usada só fora da produção (dev e testes), para rodar sem `.env`. */
const LOCAL_API_URL = 'http://localhost:3000/api';

const envSchema = z.object({
  VITE_API_URL: z
    .url({ message: 'VITE_API_URL precisa ser uma URL, ex.: https://api.viajajunto.com/api' })
    .transform((url) => url.replace(/\/+$/, '')),
});

type Env = z.infer<typeof envSchema>;

/** Valida as variáveis na carga do app: configuração errada quebra na hora, com a causa. */
function parseEnv(source: Record<string, unknown>, isProduction: boolean): Env {
  const result = envSchema.safeParse({
    VITE_API_URL: source.VITE_API_URL || (isProduction ? undefined : LOCAL_API_URL),
  });

  if (!result.success) {
    throw new Error(`Variáveis de ambiente inválidas:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
}

const env = parseEnv(import.meta.env, import.meta.env.PROD);

export { env, parseEnv };
