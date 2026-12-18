import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import { createOrderSchema } from '@hop/contracts';
import { requireAuth } from './auth.js';

const orderErrorResponses: Record<string, { statusCode: number; error: string }> = {
  subscription_required: { statusCode: 403, error: 'active_subscription_required' },
  customer_account_required: { statusCode: 403, error: 'customer_account_required' },
  idempotency_key_reused: { statusCode: 409, error: 'idempotency_key_reused' },
  delivery_address_unavailable: { statusCode: 422, error: 'delivery_address_unavailable' },
  delivery_area_unavailable: { statusCode: 422, error: 'delivery_area_unavailable' },
  product_unavailable: { statusCode: 422, error: 'one_or_more_products_unavailable' },
  invalid_order_items: { statusCode: 400, error: 'invalid_order_items' },
};

export async function registerOrderRoutes(
  app: FastifyInstance,
  authPreHandler: preHandlerHookHandler = requireAuth,
) {
  app.get('/v1/me', { preHandler: authPreHandler }, async (request, reply) => {
    const auth = request.authContext;

    if (!auth) {
      return reply.code(401).send({ error: 'authentication_required' });
    }

    return {
      userId: auth.userId,
      role: auth.role,
    };
  });

  app.post('/v1/orders', { preHandler: authPreHandler }, async (request, reply) => {
    const auth = request.authContext;

    if (!auth) {
      return reply.code(401).send({ error: 'authentication_required' });
    }

    if (auth.role !== 'customer') {
      return reply.code(403).send({ error: 'customer_account_required' });
    }

    const parsed = createOrderSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.code(400).send({
        error: 'invalid_request',
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join('.'),
          code: issue.code,
        })),
      });
    }

    const { data, error } = await auth.supabase.rpc('create_multi_partner_order', {
      p_delivery_address_id: parsed.data.deliveryAddressId,
      p_payment_method: parsed.data.paymentMethod,
      p_idempotency_key: parsed.data.idempotencyKey,
      p_items: parsed.data.items.map((item) => ({
        product_id: item.productId,
        quantity: item.quantity,
      })),
    });

    if (error) {
      const knownError = orderErrorResponses[error.message];

      if (knownError) {
        return reply.code(knownError.statusCode).send({ error: knownError.error });
      }

      request.log.error({ code: error.code, userId: auth.userId }, 'Order creation RPC failed.');
      return reply.code(500).send({ error: 'order_creation_failed' });
    }

    if (typeof data !== 'string') {
      request.log.error({ userId: auth.userId }, 'Order creation RPC returned an invalid result.');
      return reply.code(500).send({ error: 'order_creation_failed' });
    }

    return reply.code(201).send({
      orderId: data,
      status: 'new',
    });
  });
}
