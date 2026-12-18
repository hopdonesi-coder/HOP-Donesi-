import { z } from 'zod';

export const createOrderSchema = z
  .object({
    idempotencyKey: z.string().min(16).max(128),
    deliveryAddressId: z.string().uuid(),
    paymentMethod: z.enum(['cash_on_delivery', 'aircash']),
    items: z
      .array(
        z
          .object({
            productId: z.string().uuid(),
            quantity: z.number().int().min(1).max(50),
          })
          .strict(),
      )
      .min(1)
      .max(100),
  })
  .strict();

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
