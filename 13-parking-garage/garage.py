"""Tickets: issued at the entry barrier, paid at the exit."""

import itertools
from dataclasses import dataclass
from datetime import datetime

from rates import RateCard

_numbers = itertools.count(1001)


@dataclass
class Ticket:
    number: int
    plate: str
    entered_at: datetime
    exited_at: datetime | None = None
    paid_cents: int | None = None

    def minutes_parked(self) -> int:
        if self.exited_at is None:
            raise ValueError(f"ticket {self.number} hasn't exited yet")
        return int((self.exited_at - self.entered_at).total_seconds() // 60)


class Garage:
    def __init__(self, rates: RateCard, spaces: int):
        self.rates = rates
        self.spaces = spaces
        self.open_tickets: dict[str, Ticket] = {}
        self.closed_tickets: list[Ticket] = []

    def enter(self, plate: str, at: datetime) -> Ticket:
        if len(self.open_tickets) >= self.spaces:
            raise RuntimeError("garage full")
        ticket = Ticket(next(_numbers), plate, at)
        self.open_tickets[plate] = ticket
        return ticket

    def exit(self, plate: str, at: datetime) -> Ticket:
        ticket = self.open_tickets.pop(plate)
        ticket.exited_at = at
        ticket.paid_cents = self.rates.fee_cents(ticket.minutes_parked())
        self.closed_tickets.append(ticket)
        return ticket

    def takings_cents(self) -> int:
        return sum(t.paid_cents or 0 for t in self.closed_tickets)
