import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import { UserSchema, type User } from '../users/UserSchema';

export class MeApi {
  private readonly endpoint = '/api/auth/me';

  constructor(private readonly api: ApiHelper) {}

  async me(): Promise<ApiResponse<User>> {
    const res = await this.api.get(this.endpoint);
    if (!res.ok) {
      throw new Error(`GET ${this.endpoint} failed (HTTP ${res.status})`);
    }
    return {
      ...res,
      body: UserSchema.parse((res.body as { user: unknown }).user),
    };
  }
}
