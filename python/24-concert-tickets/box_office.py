"""The box office: requests put tickets on hold, checkout turns a hold into a sale."""

from clock import CLOCK
from holds import Hold, HoldBook
from sale import SaleConfig, SaleError, check_access
from tickets import TicketPool


class BoxOffice:
    def __init__(self, config: SaleConfig, pool: TicketPool):
        self.config = config
        self.pool = pool
        self.holds = HoldBook(config.hold_minutes)
        self.bought: dict[str, int] = {}

    def _expire_holds(self) -> None:
        for hold in self.holds.expire_due(CLOCK.now()):
            self.pool.release(hold.quantity)

    def request(self, customer: str, quantity: int, code: str | None = None) -> Hold:
        self._expire_holds()
        check_access(self.config, CLOCK.now(), code)
        has = self.bought.get(customer, 0) + self.holds.active_quantity(customer)
        if has + quantity > self.config.per_customer_limit:
            raise SaleError(f"limit is {self.config.per_customer_limit} per customer, {customer} already has {has}")
        self.pool.hold(quantity)
        return self.holds.place(customer, quantity)

    def checkout(self, hold_id: str) -> None:
        self._expire_holds()
        hold = self.holds.holds[hold_id]
        if hold.status != "active":
            raise SaleError(f"hold {hold_id} is {hold.status} (held until {hold.expires_at:%H:%M})")
        self.pool.sell(hold.quantity)
        hold.status = "paid"
        self.bought[hold.customer] = self.bought.get(hold.customer, 0) + hold.quantity
