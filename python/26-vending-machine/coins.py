"""Coins the machine accepts, and how it pays change back. All amounts are in cents."""

COINS = (200, 100, 25, 10, 5)  # $2, $1, quarter, dime, nickel


class CannotMakeChange(Exception):
    pass


def money(cents: int) -> str:
    return f"${cents / 100:.2f}"


def make_change(amount: int, cash_box: dict[int, int]) -> list[int]:
    """Picks coins worth `amount` from the cash box, largest coins first. Doesn't touch the box."""
    change: list[int] = []
    left = dict(cash_box)
    for coin in COINS:
        while amount >= coin and left.get(coin, 0) > 0:
            change.append(coin)
            left[coin] -= 1
            amount -= coin
    if amount:
        raise CannotMakeChange(f"can't give {money(amount)} back")
    return change
