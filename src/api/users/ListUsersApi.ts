import { z } from 'zod';
import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import { UserSchema, type User } from './UserSchema';

export class ListUsersApi {
  private readonly endpoint = '/api/users';

  constructor(private readonly api: ApiHelper) {}

  async list(): Promise<ApiResponse<User[]>> {
    const res = await this.api.get(this.endpoint);
    if (!res.ok) {
      throw new Error(`GET ${this.endpoint} failed (HTTP ${res.status})`);
    }
    return {
      ...res,
      body: z.array(UserSchema).parse((res.body as { users: unknown }).users),
    };
  }
}
