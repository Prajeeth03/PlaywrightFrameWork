import { z } from 'zod';
import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import {
  ServiceCategorySchema,
  ServiceSchema,
  type Service,
} from './ServiceSchema';

export const CreateServiceBodySchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.number().positive(),
  duration: z.string().min(1),
  category: ServiceCategorySchema,
});
export type CreateServiceBody = z.infer<typeof CreateServiceBodySchema>;

export class CreateServiceApi {
  private readonly endpoint = '/api/services';

  constructor(private readonly api: ApiHelper) {}

  async create(body: CreateServiceBody): Promise<ApiResponse<Service>> {
    const res = await this.api.post(this.endpoint, {
      data: CreateServiceBodySchema.parse(body),
    });
    if (!res.ok) {
      throw new Error(`POST ${this.endpoint} failed (HTTP ${res.status})`);
    }
    return {
      ...res,
      body: ServiceSchema.parse((res.body as { service: unknown }).service),
    };
  }
}
