import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import { ServiceSchema, type Service } from './ServiceSchema';

export class GetServiceByIdApi {
  private readonly endpoint = '/api/services';

  constructor(private readonly api: ApiHelper) {}

  async get(id: string): Promise<ApiResponse<Service>> {
    const url = `${this.endpoint}/${id}`;
    const res = await this.api.get(url);
    if (!res.ok) {
      throw new Error(`GET ${url} failed (HTTP ${res.status})`);
    }
    return {
      ...res,
      body: ServiceSchema.parse((res.body as { service: unknown }).service),
    };
  }
}
