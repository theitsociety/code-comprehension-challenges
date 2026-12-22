"""Assigns orders to couriers and frees couriers when they deliver."""

from datetime import datetime

from eta import estimate
from geo import travel_minutes
from models import Courier, Order


class Dispatcher:
    def __init__(self, couriers: list[Courier]):
        self.couriers = {c.name: c for c in couriers}
        self.waiting: list[Order] = []
        self.on_the_way: dict[str, Courier] = {}   # for the customer's live map

    def place(self, order: Order, now: datetime) -> list[Order]:
        """Returns the orders that got a courier."""
        self.waiting.append(order)
        return self._assign_waiting(now)

    def delivered(self, order: Order, now: datetime) -> list[Order]:
        order.delivered_at = now
        courier = self.on_the_way.pop(order.customer, None)
        if courier is None:
            return []  # the app sometimes reports a delivery twice
        courier.current_order = None
        courier.location = order.address
        return self._assign_waiting(now)

    def courier_for(self, customer: str) -> Courier | None:
        return self.on_the_way.get(customer)

    def _nearest_free(self, order: Order) -> Courier | None:
        free = [c for c in self.couriers.values() if c.free]
        if not free:
            return None
        return min(free, key=lambda c: (travel_minutes(c.location, order.restaurant.location), c.name))

    def _assign_waiting(self, now: datetime) -> list[Order]:
        assigned = []
        while self.waiting:
            courier = self._nearest_free(self.waiting[0])
            if courier is None:
                break
            order = self.waiting.pop(0)
            order.pickup_at, order.eta = estimate(courier, order, now)
            order.courier = courier.name
            courier.current_order = order.id
            self.on_the_way[order.customer] = courier
            assigned.append(order)
        return assigned
