import { z } from 'zod';
import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import { BookingSchema, type Booking } from './BookingSchema';

export const CreateBookingBodySchema = z.object({
  serviceId: z.string().min(1),
  vehicleMake: z.string().min(1),
  vehicleModel: z.string().min(1),
  vehicleYear: z.string().min(1),
  licensePlate: z.string().min(1),
  scheduledDate: z.string().min(1),
  scheduledTime: z.string().min(1),
  notes: z.string().optional(),
});
export type CreateBookingBody = z.infer<typeof CreateBookingBodySchema>;

export class CreateBookingApi {
  private readonly endpoint = '/api/bookings';

  constructor(private readonly api: ApiHelper) {}

  async create(body: CreateBookingBody): Promise<ApiResponse<Booking>> {
    const res = await this.api.post(this.endpoint, {
      data: CreateBookingBodySchema.parse(body),
    });
    if (!res.ok) {
      throw new Error(`POST ${this.endpoint} failed (HTTP ${res.status})`);
    }
    return {
      ...res,
      body: BookingSchema.parse((res.body as { booking: unknown }).booking),
    };
  }
}
