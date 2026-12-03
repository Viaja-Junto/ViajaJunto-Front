import type { z } from 'zod';
import type {
  memberPermissionSchema,
  tripMemberPageSchema,
  tripMemberSchema,
  updateTripMemberBodySchema,
} from '@/services/tripMembers/schemas';

type MemberPermission = z.infer<typeof memberPermissionSchema>;
type TripMember = z.infer<typeof tripMemberSchema>;
type TripMemberPage = z.infer<typeof tripMemberPageSchema>;
type UpdateTripMemberBody = z.infer<typeof updateTripMemberBodySchema>;

export type { MemberPermission, TripMember, TripMemberPage, UpdateTripMemberBody };
