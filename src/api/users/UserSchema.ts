import { z } from 'zod';

export const UserRoleSchema = z.enum(['admin', 'user']);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const UserSchema = z
  .object({
    id: z.string(),
    username: z.string(),
    name: z.string(),
    email: z.string(),
    phone: z.string().optional(),
    role: UserRoleSchema,
    createdAt: z.string().optional(),
  })
  .passthrough();
export type User = z.infer<typeof UserSchema>;
