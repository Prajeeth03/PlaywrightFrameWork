import { z } from 'zod';
import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import { BookingSchema, type Booking } from './BookingSchema';

export class GetBookingHistoryApi {
  private readonly endpoint = '/api/bookings/history';

  constructor(private readonly api: ApiHelper) {}

  async history(): Promise<ApiResponse<Booking[]>> {
    const res = await this.api.get(this.endpoint);
    if (!res.ok) {
      throw new Error(`GET ${this.endpoint} failed (HTTP ${res.status})`);
    }
    return {
      ...res,
      body: z
        .array(BookingSchema)
        .parse((res.body as { bookings: unknown }).bookings),
    };
  }
}
