import { z } from 'zod';
import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import { UserRoleSchema, UserSchema, type User } from './UserSchema';

export const CreateUserBodySchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  role: UserRoleSchema,
});
export type CreateUserBody = z.infer<typeof CreateUserBodySchema>;

export class CreateUserApi {
  private readonly endpoint = '/api/users';

  constructor(private readonly api: ApiHelper) {}

  async create(body: CreateUserBody): Promise<ApiResponse<User>> {
    const res = await this.api.post(this.endpoint, {
      data: CreateUserBodySchema.parse(body),
    });
    if (!res.ok) {
      throw new Error(`POST ${this.endpoint} failed (HTTP ${res.status})`);
    }
    return {
      ...res,
      body: UserSchema.parse((res.body as { user: unknown }).user),
    };
  }
}
