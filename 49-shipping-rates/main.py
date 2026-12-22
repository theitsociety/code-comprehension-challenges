"""Checkout: shipping quotes for four carts."""

from cart import Cart, Item
from shipping import dollars, quote

MUG = Item("Mug", 1450, 0.4, "east")
TEE = Item("T-shirt", 2200, 0.25, "east")
POSTER = Item("Poster", 1850, 0.3, "west")
LAMP = Item("Desk lamp", 4799, 2.8, "west")


def checkout(customer: str, cart: Cart, zone: str) -> None:
    q = quote(cart, zone)
    subtotal = cart.subtotal_cents()
    print(f"{customer}: {zone}, items {dollars(subtotal)}, {cart.weight_kg():.2f} kg")
    if q.free:
        print("  shipping free (orders from $50)")
    for p in q.parcels:
        print(f"  parcel from {p.warehouse:5} {p.weight_kg:4.2f} kg  bracket up to {p.bracket_kg:g} kg  "
              f"{dollars(p.cost_cents):>7}")
    print(f"  total {dollars(subtotal + q.cost_cents)}")


def main() -> None:
    noor = Cart()
    noor.add(MUG, 2)
    noor.add(TEE, 2)
    checkout("Noor", noor, "local")

    eli = Cart()
    eli.add(POSTER)
    checkout("Eli", eli, "national")

    hana = Cart()
    hana.add(LAMP)
    hana.add(MUG)
    checkout("Hana", hana, "international")

    gus = Cart()
    gus.add(MUG)
    gus.add(POSTER)
    checkout("Gus", gus, "national")


if __name__ == "__main__":
    main()
