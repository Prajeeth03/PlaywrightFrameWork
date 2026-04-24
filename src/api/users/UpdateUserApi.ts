import { z } from 'zod';
import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import { UserRoleSchema, UserSchema, type User } from './UserSchema';

export const UpdateUserBodySchema = z
  .object({
    password: z.string().min(1),
    name: z.string().min(1),
    email: z.string().email(),
    phone: z.string(),
    role: UserRoleSchema,
  })
  .partial();
export type UpdateUserBody = z.infer<typeof UpdateUserBodySchema>;

export class UpdateUserApi {
  private readonly endpoint = '/api/users';

  constructor(private readonly api: ApiHelper) {}

  async update(id: string, body: UpdateUserBody): Promise<ApiResponse<User>> {
    const url = `${this.endpoint}/${id}`;
    const res = await this.api.put(url, { data: body });
    if (!res.ok) {
      throw new Error(`PUT ${url} failed (HTTP ${res.status})`);
    }
    return {
      ...res,
      body: UserSchema.parse((res.body as { user: unknown }).user),
    };
  }
}
