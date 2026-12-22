"""Works out each person's share of a bill."""

from bill import Bill


def food_shares(bill: Bill) -> dict[str, float]:
    """What each person ate, before tax and tip. A shared dish is split evenly."""
    shares = {person: 0.0 for person in bill.people()}
    for dish in bill.dishes:
        each = dish.price / len(dish.shared_by)
        for person in dish.shared_by:
            shares[person] += each
    return shares


def person_totals(bill: Bill) -> dict[str, float]:
    """Each person's share of the whole bill, in dollars and cents.

    Tax and tip are added in proportion to what each person ate.
    """
    extras = (bill.tax() + bill.tip()) / bill.subtotal()
    return {person: round(food * (1 + extras), 2) for person, food in food_shares(bill).items()}
