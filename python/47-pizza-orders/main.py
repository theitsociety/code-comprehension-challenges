"""Friday evening at the till: two orders, two receipts."""

from order import Order, Pizza
from pricing import dollars, receipt


def print_receipt(order: Order) -> None:
    lines, total = receipt(order)
    print(f"\nReceipt for {order.customer}")
    for text, amount in lines:
        print(f"  {text:48} {dollars(amount):>8}")
    print(f"  {'TOTAL':48} {dollars(total):>8}")


def main() -> None:
    # Sam: two large pizzas and drinks.
    sam = Order("Sam")
    first = sam.add_pizza(Pizza("large"))
    first.add("pepperoni")
    first.add("mushrooms")
    sam.add_pizza(Pizza("large", ["peppers", "onions", "olives"]))
    sam.drinks = 2
    print_receipt(sam)

    # Kim: pizzas for a kids' party.
    kim = Order("Kim")
    kim.add_pizza(Pizza("large", ["pepperoni"]))
    kim.add_pizza(Pizza("medium"))
    kim.add_pizza(Pizza("medium", ["pineapple", "onions"]))
    kim.add_pizza(Pizza("small", ["olives", "peppers"]))
    print_receipt(kim)


if __name__ == "__main__":
    main()
