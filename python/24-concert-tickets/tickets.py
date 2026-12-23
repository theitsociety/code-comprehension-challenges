"""The ticket pool: every ticket is available, held for someone who's paying, or sold."""


class SoldOut(Exception):
    pass


class TicketPool:
    def __init__(self, total: int):
        self.total = total
        self.held = 0
        self.sold = 0

    def available(self) -> int:
        return self.total - self.held - self.sold

    def hold(self, quantity: int) -> None:
        if quantity > self.available():
            raise SoldOut(f"only {self.available()} tickets left")
        self.held += quantity

    def release(self, quantity: int) -> None:
        self.held -= quantity

    def sell(self, quantity: int) -> None:
        """Held tickets become sold."""
        self.held -= quantity
        self.sold += quantity
