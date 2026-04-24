import { z } from 'zod';
import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import { BookingSchema, type Booking } from './BookingSchema';

export const UpdateBookingBodySchema = z
  .object({
    serviceId: z.string().min(1),
    vehicleMake: z.string().min(1),
    vehicleModel: z.string().min(1),
    vehicleYear: z.string().min(1),
    licensePlate: z.string().min(1),
    scheduledDate: z.string().min(1),
    scheduledTime: z.string().min(1),
    notes: z.string(),
  })
  .partial();
export type UpdateBookingBody = z.infer<typeof UpdateBookingBodySchema>;

export class UpdateBookingApi {
  private readonly endpoint = '/api/bookings';

  constructor(private readonly api: ApiHelper) {}

  async update(
    id: string,
    body: UpdateBookingBody,
  ): Promise<ApiResponse<Booking>> {
    const url = `${this.endpoint}/${id}`;
    const res = await this.api.put(url, { data: body });
    if (!res.ok) {
      throw new Error(`PUT ${url} failed (HTTP ${res.status})`);
    }
    return {
      ...res,
      body: BookingSchema.parse((res.body as { booking: unknown }).booking),
    };
  }
}
