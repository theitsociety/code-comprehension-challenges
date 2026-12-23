"""A day at a small online shop. Support tools call cancel() when a customer asks."""

import audit
from inventory import Inventory, OutOfStock
from orders import OrderService


def show(inventory: Inventory, label: str) -> None:
    print(f"\n[{label}]  sku: on_hand / reserved / available")
    for sku, (on_hand, reserved, available) in inventory.snapshot().items():
        print(f"  {sku:8} {on_hand:3} / {reserved:3} / {available:3}")


def main() -> None:
    inventory = Inventory({"keyboard": 10, "mouse": 5, "monitor": 2})
    shop = OrderService(inventory)

    a = shop.place({"keyboard": 3, "mouse": 2})
    try:
        shop.place({"monitor": 1, "mouse": 4})
    except OutOfStock as e:
        print(f"order rejected: {e}")
    show(inventory, "after orders")

    shop.ship(a.id)
    show(inventory, f"after shipping {a.id}")

    # Support handles a "cancel my order" request.
    shop.cancel(a.id)
    show(inventory, f"after cancel {a.id}")

    c = shop.place({"mouse": 5})
    shop.ship(c.id)
    show(inventory, f"after shipping {c.id}")

    print("\naudit log:")
    for line in audit.entries():
        print(" ", line)


if __name__ == "__main__":
    main()
