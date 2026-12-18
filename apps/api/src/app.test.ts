import assert from 'node:assert/strict';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { preHandlerHookHandler } from 'fastify';
import { test } from 'node:test';
import type { UserRole } from '@hop/domain';
import { buildApp } from './app.js';

const customerId = 'a2f2ac16-c69c-4e6c-8d95-3dfc7ac6a1d4';
const deliveryAddressId = 'a2f2ac16-c69c-4e6c-8d95-3dfc7ac6a1d4';
const productId = 'b3f2ac16-c69c-4e6c-8d95-3dfc7ac6a1d4';
const orderId = 'c4f2ac16-c69c-4e6c-8d95-3dfc7ac6a1d4';

const validOrder = {
  idempotencyKey: 'order-request-2026-0001',
  deliveryAddressId,
  paymentMethod: 'aircash',
  items: [{ productId, quantity: 2 }],
};

type RpcResult = {
  data: unknown;
  error: { message: string; code?: string } | null;
};

async function buildAuthenticatedApp(role: UserRole, rpcResult: RpcResult) {
  const rpcCalls: Array<{ functionName: string; args: Record<string, unknown> }> = [];
  const fakeSupabase = {
    rpc: async (functionName: string, args: Record<string, unknown>) => {
      rpcCalls.push({ functionName, args });
      return rpcResult;
    },
  } as unknown as SupabaseClient;

  const authPreHandler: preHandlerHookHandler = async (request) => {
    request.authContext = {
      userId: customerId,
      role,
      accessToken: 'test-access-token',
      supabase: fakeSupabase,
    };
  };

  return {
    app: await buildApp({ authPreHandler }),
    rpcCalls,
  };
}

test('health endpoint is public and reports API liveness', async () => {
  const app = await buildApp();

  try {
    const response = await app.inject({ method: 'GET', url: '/health/live' });
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), { status: 'ok', service: 'hop-api' });
  } finally {
    await app.close();
  }
});

test('protected identity endpoint rejects requests without a bearer token', async () => {
  const app = await buildApp();

  try {
    const response = await app.inject({ method: 'GET', url: '/v1/me' });
    assert.equal(response.statusCode, 401);
    assert.deepEqual(response.json(), { error: 'authentication_required' });
  } finally {
    await app.close();
  }
});

test('authenticated identity endpoint returns the verified server-side role', async () => {
  const { app } = await buildAuthenticatedApp('partner_user', { data: null, error: null });

  try {
    const response = await app.inject({ method: 'GET', url: '/v1/me' });
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), {
      userId: customerId,
      role: 'partner_user',
    });
  } finally {
    await app.close();
  }
});

test('non-customer roles cannot create orders or call the order RPC', async () => {
  const { app, rpcCalls } = await buildAuthenticatedApp('partner_user', {
    data: orderId,
    error: null,
  });

  try {
    const response = await app.inject({
      method: 'POST',
      url: '/v1/orders',
      payload: validOrder,
    });

    assert.equal(response.statusCode, 403);
    assert.deepEqual(response.json(), { error: 'customer_account_required' });
    assert.equal(rpcCalls.length, 0);
  } finally {
    await app.close();
  }
});

test('customer order endpoint rejects invalid contracts before calling the database', async () => {
  const { app, rpcCalls } = await buildAuthenticatedApp('customer', {
    data: orderId,
    error: null,
  });

  try {
    const response = await app.inject({
      method: 'POST',
      url: '/v1/orders',
      payload: {
        ...validOrder,
        items: [{ ...validOrder.items[0], partnerId: 'd5f2ac16-c69c-4e6c-8d95-3dfc7ac6a1d4' }],
      },
    });

    assert.equal(response.statusCode, 400);
    assert.deepEqual(response.json().error, 'invalid_request');
    assert.equal(rpcCalls.length, 0);
  } finally {
    await app.close();
  }
});

test('valid customer request calls the atomic multi-partner RPC with trusted input only', async () => {
  const { app, rpcCalls } = await buildAuthenticatedApp('customer', {
    data: orderId,
    error: null,
  });

  try {
    const response = await app.inject({
      method: 'POST',
      url: '/v1/orders',
      payload: validOrder,
    });

    assert.equal(response.statusCode, 201);
    assert.deepEqual(response.json(), { orderId, status: 'new' });
    assert.deepEqual(rpcCalls, [
      {
        functionName: 'create_multi_partner_order',
        args: {
          p_delivery_address_id: deliveryAddressId,
          p_payment_method: 'aircash',
          p_idempotency_key: 'order-request-2026-0001',
          p_items: [{ product_id: productId, quantity: 2 }],
        },
      },
    ]);
  } finally {
    await app.close();
  }
});

test('subscription errors are mapped to a stable forbidden response', async () => {
  const { app } = await buildAuthenticatedApp('customer', {
    data: null,
    error: { message: 'subscription_required', code: 'P0001' },
  });

  try {
    const response = await app.inject({
      method: 'POST',
      url: '/v1/orders',
      payload: validOrder,
    });

    assert.equal(response.statusCode, 403);
    assert.deepEqual(response.json(), { error: 'active_subscription_required' });
  } finally {
    await app.close();
  }
});

test('idempotency key conflicts are mapped to HTTP 409', async () => {
  const { app } = await buildAuthenticatedApp('customer', {
    data: null,
    error: { message: 'idempotency_key_reused', code: 'P0001' },
  });

  try {
    const response = await app.inject({
      method: 'POST',
      url: '/v1/orders',
      payload: validOrder,
    });

    assert.equal(response.statusCode, 409);
    assert.deepEqual(response.json(), { error: 'idempotency_key_reused' });
  } finally {
    await app.close();
  }
});

test('unknown database errors return a generic response without leaking internals', async () => {
  const { app } = await buildAuthenticatedApp('customer', {
    data: null,
    error: { message: 'connection details must not leak', code: '08006' },
  });

  try {
    const response = await app.inject({
      method: 'POST',
      url: '/v1/orders',
      payload: validOrder,
    });

    assert.equal(response.statusCode, 500);
    assert.deepEqual(response.json(), { error: 'order_creation_failed' });
    assert.equal(JSON.stringify(response.json()).includes('connection details'), false);
  } finally {
    await app.close();
  }
});
