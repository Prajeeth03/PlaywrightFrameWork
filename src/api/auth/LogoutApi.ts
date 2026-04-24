import { ApiHelper } from '../../utils/ApiHelper';

export class LogoutApi {
  private readonly endpoint = '/api/auth/logout';

  constructor(private readonly api: ApiHelper) {}

  async logout(): Promise<void> {
    await this.api.post(this.endpoint);
  }
}
