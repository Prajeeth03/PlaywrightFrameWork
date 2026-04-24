import { ApiHelper, ApiResponse } from '../../utils/ApiHelper';
import { BookingSchema, type Booking } from './BookingSchema';

export class GetBookingByIdApi {
  private readonly endpoint = '/api/bookings';

  constructor(private readonly api: ApiHelper) {}

  async get(id: string): Promise<ApiResponse<Booking>> {
    const url = `${this.endpoint}/${id}`;
    const res = await this.api.get(url);
    if (!res.ok) {
      throw new Error(`GET ${url} failed (HTTP ${res.status})`);
    }
    return {
      ...res,
      body: BookingSchema.parse((res.body as { booking: unknown }).booking),
    };
  }
}
