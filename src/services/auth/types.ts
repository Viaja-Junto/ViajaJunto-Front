import type { z } from 'zod';
import type {
  accessTokenSchema,
  currentUserSchema,
  loginBodySchema,
  registerBodySchema,
  userRoleSchema,
} from '@/services/auth/schemas';

type LoginBody = z.infer<typeof loginBodySchema>;
type RegisterBody = z.infer<typeof registerBodySchema>;
type AccessToken = z.infer<typeof accessTokenSchema>;
type UserRole = z.infer<typeof userRoleSchema>;
type CurrentUser = z.infer<typeof currentUserSchema>;

export type { AccessToken, CurrentUser, LoginBody, RegisterBody, UserRole };
