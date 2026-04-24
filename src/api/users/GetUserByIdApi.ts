import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import { UserSchema, type User } from './UserSchema';

export class GetUserByIdApi {
  private readonly endpoint = '/api/users';

  constructor(private readonly api: ApiHelper) {}

  async get(id: string): Promise<ApiResponse<User>> {
    const url = `${this.endpoint}/${id}`;
    const res = await this.api.get(url);
    if (!res.ok) {
      throw new Error(`GET ${url} failed (HTTP ${res.status})`);
    }
    return {
      ...res,
      body: UserSchema.parse((res.body as { user: unknown }).user),
    };
  }
}
