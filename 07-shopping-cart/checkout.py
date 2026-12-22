"""Checkout: coupon discount, shipping and the final total."""

from dataclasses import dataclass

from cart import Cart

COUPONS = {"SPRING10": 10, "WELCOME15": 15}  # code -> percent off
SHIPPING_CENTS = 599
FREE_SHIPPING_MIN = 50  # orders of $50 or more (after the coupon) ship free


@dataclass
class Receipt:
    subtotal_cents: int
    discount_cents: int
    shipping_cents: int

    @property
    def total_cents(self) -> int:
        return self.subtotal_cents - self.discount_cents + self.shipping_cents


def discount_cents(subtotal_cents: int, coupon: str | None) -> int:
    if coupon is None:
        return 0
    percent = COUPONS.get(coupon.upper(), 0)
    return round(subtotal_cents * percent / 100)


def shipping_cents(goods_cents: int) -> int:
    if goods_cents >= FREE_SHIPPING_MIN:
        return 0
    return SHIPPING_CENTS


def checkout(cart: Cart) -> Receipt:
    subtotal = cart.subtotal_cents()
    discount = discount_cents(subtotal, cart.coupon)
    return Receipt(subtotal, discount, shipping_cents(subtotal - discount))
