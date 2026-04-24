import { z } from 'zod';
import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import { ServiceSchema, type Service } from './ServiceSchema';

export class ListServicesApi {
  private readonly endpoint = '/api/services';

  constructor(private readonly api: ApiHelper) {}

  async list(): Promise<ApiResponse<Service[]>> {
    const res = await this.api.get(this.endpoint);
    if (!res.ok) {
      throw new Error(`GET ${this.endpoint} failed (HTTP ${res.status})`);
    }
    return {
      ...res,
      body: z
        .array(ServiceSchema)
        .parse((res.body as { services: unknown }).services),
    };
  }
}
