import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import { ServiceSchema, type Service } from './ServiceSchema';

export class ToggleServiceApi {
  private readonly endpoint = '/api/services';

  constructor(private readonly api: ApiHelper) {}

  async toggle(id: string): Promise<ApiResponse<Service>> {
    const url = `${this.endpoint}/${id}/toggle`;
    const res = await this.api.patch(url);
    if (!res.ok) {
      throw new Error(`PATCH ${url} failed (HTTP ${res.status})`);
    }
    return {
      ...res,
      body: ServiceSchema.parse((res.body as { service: unknown }).service),
    };
  }
}
