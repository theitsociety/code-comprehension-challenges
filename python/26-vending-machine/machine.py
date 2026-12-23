"""The vending machine: slots of products, a cash box, and the buy flow."""

from dataclasses import dataclass

from coins import COINS, CannotMakeChange, make_change, money


class SoldOut(Exception):
    pass


class NotEnoughMoney(Exception):
    pass


@dataclass
class Slot:
    product: str
    price: int  # cents
    count: int


class VendingMachine:
    def __init__(self, slots: dict[str, Slot], cash_box: dict[int, int]):
        self.slots = slots
        self.cash_box = {coin: cash_box.get(coin, 0) for coin in COINS}
        self.takings = 0

    def buy(self, code: str, inserted: list[int]) -> list[int]:
        """Sells one item from slot `code`. Returns the change; raises (coins go back) if it can't sell."""
        for coin in inserted:
            if coin not in COINS:
                raise ValueError(f"unknown coin: {coin}")
        slot = self.slots[code]
        if slot.count == 0:
            raise SoldOut(f"{slot.product} is sold out")
        paid = sum(inserted)
        if paid <= slot.price:
            raise NotEnoughMoney(f"{slot.product} costs {money(slot.price)}, inserted {money(paid)}")

        for coin in inserted:
            self.cash_box[coin] += 1
        try:
            change = make_change(paid - slot.price, self.cash_box)
        except CannotMakeChange:
            for coin in inserted:
                self.cash_box[coin] -= 1
            raise
        for coin in change:
            self.cash_box[coin] -= 1
        slot.count -= 1
        self.takings += slot.price
        return change

    def cash_total(self) -> int:
        return sum(coin * n for coin, n in self.cash_box.items())
