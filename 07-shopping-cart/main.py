"""Two customers check out on the same afternoon."""

from cart import Cart
from catalog import money
from checkout import checkout


def print_receipt(customer: str, cart: Cart) -> None:
    receipt = checkout(cart)
    print(f"\n{customer}")
    for product, qty in cart.lines():
        print(f"  {qty} x {product.name:14} {money(product.price_cents * qty):>9}")
    print(f"  {'Subtotal':18} {money(receipt.subtotal_cents):>9}")
    if receipt.discount_cents:
        print(f"  {'Coupon ' + cart.coupon:18} {'-' + money(receipt.discount_cents):>9}")
    print(f"  {'Shipping':18} {money(receipt.shipping_cents):>9}")
    print(f"  {'Total':18} {money(receipt.total_cents):>9}")


def main() -> None:
    print("Free shipping on orders of $50 or more!")

    priya = Cart()
    priya.add("TEE-M", 2)
    priya.add("MUG-01")
    priya.add("NB-A5", 3)
    priya.set_quantity("NB-A5", 2)
    priya.coupon = "spring10"
    print_receipt("Priya", priya)

    tom = Cart()
    tom.add("BAG-01")
    tom.add("NB-A5")
    print_receipt("Tom", tom)


if __name__ == "__main__":
    main()
