import { ApiHelper } from '../../utils/ApiHelper';

export class DeleteUserApi {
  private readonly endpoint = '/api/users';

  constructor(private readonly api: ApiHelper) {}

  async delete(id: string): Promise<void> {
    const url = `${this.endpoint}/${id}`;
    const res = await this.api.delete(url);
    if (!res.ok) {
      throw new Error(`DELETE ${url} failed (HTTP ${res.status})`);
    }
  }
}
