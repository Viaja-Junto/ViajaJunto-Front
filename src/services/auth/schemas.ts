import { z } from 'zod';

const EMAIL_MAX = 254;
const NAME_MIN = 2;
const NAME_MAX = 80;
const PASSWORD_MIN = 8;
const PASSWORD_MAX = 72;

const emailField = z
  .string()
  .trim()
  .min(1, 'Informe seu e-mail.')
  .max(EMAIL_MAX, `O e-mail pode ter até ${EMAIL_MAX} caracteres.`)
  .pipe(z.email('Informe um e-mail válido, como ana@exemplo.com.'));

/** POST /auth/login */
const loginBodySchema = z.object({
  email: emailField,
  password: z
    .string()
    .min(1, 'Informe sua senha.')
    .max(PASSWORD_MAX, `A senha pode ter até ${PASSWORD_MAX} caracteres.`),
});

/** POST /auth/register. Os limites são os mesmos do back (RegisterDto). */
const registerBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(NAME_MIN, `Informe um nome com pelo menos ${NAME_MIN} letras.`)
    .max(NAME_MAX, `O nome pode ter até ${NAME_MAX} caracteres.`),
  email: emailField,
  password: z
    .string()
    .min(PASSWORD_MIN, `A senha precisa ter pelo menos ${PASSWORD_MIN} caracteres.`)
    .max(PASSWORD_MAX, `A senha pode ter até ${PASSWORD_MAX} caracteres.`),
});

/** Resposta de login, cadastro e do retorno do Google. */
const accessTokenSchema = z.object({
  accessToken: z.string().min(1),
  tokenType: z.literal('Bearer'),
  expiresIn: z.number().int().positive(),
});

const userRoleSchema = z.enum(['USER', 'ADMIN']);

/** GET /auth/me */
const currentUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: userRoleSchema,
  createdAt: z.iso.datetime(),
});

export {
  accessTokenSchema,
  currentUserSchema,
  loginBodySchema,
  PASSWORD_MAX,
  PASSWORD_MIN,
  registerBodySchema,
  userRoleSchema,
};
