"""Friday evening rush: orders come in, couriers deliver them, freed couriers take waiting orders."""

import heapq
from datetime import datetime

from dispatch import Dispatcher
from models import Courier, Order, Restaurant

ROMA = Restaurant("Pizza Roma", (1, 0), prep_minutes=15)
KAI = Restaurant("Sushi Kai", (2, 2), prep_minutes=20)
TACO = Restaurant("Taco Loco", (5, 4), prep_minutes=10)


def at(hhmm: str) -> datetime:
    hour, minute = map(int, hhmm.split(":"))
    return datetime(2026, 10, 9, hour, minute)


def main() -> None:
    dispatcher = Dispatcher([Courier("Ana", (0, 0)), Courier("Ben", (3, 2)), Courier("Cem", (5, 5))])
    orders = [
        Order(1, "Lena", ROMA, (3, 1), at("18:00")),
        Order(2, "Max", TACO, (6, 6), at("18:02")),
        Order(3, "Lena", KAI, (3, 1), at("18:05")),
        Order(4, "Noor", ROMA, (0, 3), at("18:10")),
        Order(5, "Omar", KAI, (1, 4), at("18:30")),
    ]
    events = [(o.placed_at, o.id, "placed", o) for o in orders]
    heapq.heapify(events)

    while events:
        now, _, kind, order = heapq.heappop(events)
        if kind == "placed":
            print(f"{now:%H:%M}  #{order.id} {order.customer} orders from {order.restaurant.name}")
            assigned = dispatcher.place(order, now)
        else:
            print(f"{now:%H:%M}  #{order.id} delivered to {order.customer} by {order.courier}")
            assigned = dispatcher.delivered(order, now)
        for a in assigned:
            print(f"        #{a.id} -> {a.courier}, pickup {a.pickup_at:%H:%M}, ETA {a.eta:%H:%M}")
            heapq.heappush(events, (a.eta, a.id, "delivered", a))
        if kind == "placed" and order.courier is None:
            print(f"        #{order.id} waits for a courier")

    print("\nEnd of the rush:")
    for courier in dispatcher.couriers.values():
        state = f"busy with #{courier.current_order}" if courier.current_order else "free"
        print(f"  {courier.name}: {state}, at {courier.location}")
    undelivered = [o.id for o in orders if o.delivered_at is None]
    print(f"  orders not delivered: {undelivered or 'none'}")


if __name__ == "__main__":
    main()
