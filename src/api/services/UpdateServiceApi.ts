import { z } from 'zod';
import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import {
  ServiceCategorySchema,
  ServiceSchema,
  type Service,
} from './ServiceSchema';

export const UpdateServiceBodySchema = z
  .object({
    name: z.string().min(1),
    description: z.string(),
    price: z.number().positive(),
    duration: z.string().min(1),
    category: ServiceCategorySchema,
  })
  .partial();
export type UpdateServiceBody = z.infer<typeof UpdateServiceBodySchema>;

export class UpdateServiceApi {
  private readonly endpoint = '/api/services';

  constructor(private readonly api: ApiHelper) {}

  async update(
    id: string,
    body: UpdateServiceBody,
  ): Promise<ApiResponse<Service>> {
    const url = `${this.endpoint}/${id}`;
    const res = await this.api.put(url, { data: body });
    if (!res.ok) {
      throw new Error(`PUT ${url} failed (HTTP ${res.status})`);
    }
    return {
      ...res,
      body: ServiceSchema.parse((res.body as { service: unknown }).service),
    };
  }
}
