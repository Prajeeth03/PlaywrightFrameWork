import { ApiHelper } from '../../utils/ApiHelper';

export class DeleteServiceApi {
  private readonly endpoint = '/api/services';

  constructor(private readonly api: ApiHelper) {}

  async delete(id: string): Promise<void> {
    const url = `${this.endpoint}/${id}`;
    const res = await this.api.delete(url);
    if (!res.ok) {
      throw new Error(`DELETE ${url} failed (HTTP ${res.status})`);
    }
  }
}
