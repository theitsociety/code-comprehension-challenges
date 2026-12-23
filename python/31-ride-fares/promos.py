"""Promo codes: a percentage off the fare, up to a cap."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Promo:
    code: str
    percent_off: int
    max_off: int  # cents

    def discount(self, amount: int) -> int:
        return min(round(amount * self.percent_off / 100), self.max_off)


PROMOS = {
    "WELCOME20": Promo("WELCOME20", 20, 500),
    "NIGHTOWL": Promo("NIGHTOWL", 10, 300),
}


def find_promo(code: str | None) -> Promo | None:
    if not code:
        return None
    return PROMOS.get(code.strip().upper())
