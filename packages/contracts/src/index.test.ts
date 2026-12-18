import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createOrderSchema } from './index.js';

const validOrder = {
  idempotencyKey: 'order-request-2026-0001',
  deliveryAddressId: 'a2f2ac16-c69c-4e6c-8d95-3dfc7ac6a1d4',
  paymentMethod: 'cash_on_delivery',
  items: [
    {
      productId: 'b3f2ac16-c69c-4e6c-8d95-3dfc7ac6a1d4',
      quantity: 2,
    },
  ],
} as const;

test('create order contract accepts a valid customer request', () => {
  assert.equal(createOrderSchema.safeParse(validOrder).success, true);
});

test('create order contract rejects a client-supplied partner id', () => {
  const result = createOrderSchema.safeParse({
    ...validOrder,
    items: [
      {
        ...validOrder.items[0],
        partnerId: 'c4f2ac16-c69c-4e6c-8d95-3dfc7ac6a1d4',
      },
    ],
  });

  assert.equal(result.success, false);
});

test('create order contract rejects unsupported payment methods', () => {
  const result = createOrderSchema.safeParse({
    ...validOrder,
    paymentMethod: 'crypto',
  });

  assert.equal(result.success, false);
});
