/** Checkout: coupon discount, shipping and the final total. */

import type { Cart } from './cart.ts';

const COUPONS: Record<string, number> = { SPRING10: 10, WELCOME15: 15 }; // code -> percent off
export const SHIPPING_CENTS = 599;
const FREE_SHIPPING_MIN = 50; // orders of $50 or more (after the coupon) ship free

export interface Receipt {
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
}

export function discountCents(subtotalCents: number, coupon?: string): number {
  if (coupon === undefined) {
    return 0;
  }
  const percent = COUPONS[coupon.toUpperCase()] ?? 0;
  return Math.round((subtotalCents * percent) / 100);
}

export function shippingCents(goodsCents: number): number {
  if (goodsCents >= FREE_SHIPPING_MIN) {
    return 0;
  }
  return SHIPPING_CENTS;
}

export function checkout(cart: Cart): Receipt {
  const subtotal = cart.subtotalCents();
  const discount = discountCents(subtotal, cart.coupon);
  const shipping = shippingCents(subtotal - discount);
  return {
    subtotalCents: subtotal,
    discountCents: discount,
    shippingCents: shipping,
    totalCents: subtotal - discount + shipping,
  };
}
