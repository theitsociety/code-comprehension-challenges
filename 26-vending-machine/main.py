"""A lunchtime queue at the office vending machine."""

from coins import CannotMakeChange, money
from machine import NotEnoughMoney, Slot, SoldOut, VendingMachine


def main() -> None:
    machine = VendingMachine(
        slots={
            "A1": Slot("cola", 150, 5),
            "A2": Slot("water", 125, 3),
            "B1": Slot("chips", 175, 1),
            "B2": Slot("cookies", 95, 4),
        },
        cash_box={100: 2, 25: 4, 10: 5, 5: 2},
    )
    queue = [
        ("Ana", "A1", [200]),
        ("Ben", "B1", [100, 100]),
        ("Cem", "B1", [200]),
        ("Dee", "A2", [100, 25]),
        ("Eli", "B2", [100]),
        ("Fay", "A1", [100, 25]),
    ]
    for customer, code, inserted in queue:
        try:
            change = machine.buy(code, inserted)
        except (SoldOut, NotEnoughMoney, CannotMakeChange) as e:
            print(f"{customer:4} {code}: refused ({e}), coins returned")
            continue
        product = machine.slots[code].product
        coins = " + ".join(money(c) for c in change) or "none"
        print(f"{customer:4} {code}: got {product}, change {coins}")

    print("\nstock:")
    for code, slot in machine.slots.items():
        print(f"  {code} {slot.product:8} {slot.count} left at {money(slot.price)}")
    print(f"\ntakings: {money(machine.takings)}, cash box holds {money(machine.cash_total())}")


if __name__ == "__main__":
    main()
