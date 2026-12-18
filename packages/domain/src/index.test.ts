import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canCustomerCancelOrder, ORDER_STATUSES } from './index.js';

test('customer can cancel before driver acceptance', () => {
  assert.equal(canCustomerCancelOrder(null), true);
});

test('customer cannot self-cancel after driver acceptance', () => {
  assert.equal(canCustomerCancelOrder(new Date('2026-12-18T10:00:00Z')), false);
});

test('order lifecycle vocabulary is stable', () => {
  assert.deepEqual(ORDER_STATUSES, [
    'new',
    'waiting_for_preparation',
    'ready_for_pickup',
    'in_delivery',
    'completed',
    'cancelled',
  ]);
});
