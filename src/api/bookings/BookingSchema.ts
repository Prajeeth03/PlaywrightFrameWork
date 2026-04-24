import { z } from 'zod';

export const BookingStatusSchema = z.enum([
  'pending',
  'confirmed',
  'in-progress',
  'completed',
  'declined',
  'cancelled',
]);
export type BookingStatus = z.infer<typeof BookingStatusSchema>;

export const BookingSchema = z
  .object({
    id: z.string(),
    userId: z.string(),
    serviceId: z.string(),
    serviceName: z.string().optional(),
    vehicleMake: z.string(),
    vehicleModel: z.string(),
    vehicleYear: z.string(),
    licensePlate: z.string(),
    scheduledDate: z.string(),
    scheduledTime: z.string(),
    notes: z.string().optional(),
    status: BookingStatusSchema,
    price: z.number().optional(),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
  })
  .passthrough();
export type Booking = z.infer<typeof BookingSchema>;
