import { z } from 'zod';

export const ServiceCategorySchema = z.enum([
  'maintenance',
  'cleaning',
  'inspection',
  'repair',
]);
export type ServiceCategory = z.infer<typeof ServiceCategorySchema>;

export const ServiceSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    description: z.string().optional(),
    price: z.number(),
    duration: z.string(),
    category: ServiceCategorySchema,
    isActive: z.boolean().optional(),
    createdAt: z.string().optional(),
  })
  .passthrough();
export type Service = z.infer<typeof ServiceSchema>;
