import { z } from 'zod';
import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import { BookingSchema, type Booking } from './BookingSchema';

export class ListBookingsApi {
  private readonly endpoint = '/api/bookings';

  constructor(private readonly api: ApiHelper) {}

  async list(): Promise<ApiResponse<Booking[]>> {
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
