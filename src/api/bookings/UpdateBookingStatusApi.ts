import { z } from 'zod';
import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import {
  BookingSchema,
  BookingStatusSchema,
  type Booking,
} from './BookingSchema';

export const UpdateBookingStatusBodySchema = z.object({
  status: BookingStatusSchema,
});
export type UpdateBookingStatusBody = z.infer<
  typeof UpdateBookingStatusBodySchema
>;

export class UpdateBookingStatusApi {
  private readonly endpoint = '/api/bookings';

  constructor(private readonly api: ApiHelper) {}

  async updateStatus(
    id: string,
    body: UpdateBookingStatusBody,
  ): Promise<ApiResponse<Booking>> {
    const url = `${this.endpoint}/${id}/status`;
    const res = await this.api.patch(url, {
      data: UpdateBookingStatusBodySchema.parse(body),
    });
    if (!res.ok) {
      throw new Error(`PATCH ${url} failed (HTTP ${res.status})`);
    }
    return {
      ...res,
      body: BookingSchema.parse((res.body as { booking: unknown }).booking),
    };
  }
}
