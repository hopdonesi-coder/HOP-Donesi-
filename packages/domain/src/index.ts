export const ORDER_STATUSES = [
  'new',
  'waiting_for_preparation',
  'ready_for_pickup',
  'in_delivery',
  'completed',
  'cancelled',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ['cash_on_delivery', 'aircash'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const SUBSCRIPTION_PLANS = ['START', 'PLUS', 'PREMIUM'] as const;
export type SubscriptionPlan = (typeof SUBSCRIPTION_PLANS)[number];

export const USER_ROLES = ['customer', 'partner_user', 'driver', 'admin', 'system_worker'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export function canCustomerCancelOrder(driverAcceptedAt: Date | null): boolean {
  return driverAcceptedAt === null;
}
