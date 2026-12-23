"""Pickup time and ETA for a courier taking an order."""

from datetime import datetime, timedelta

from geo import travel_minutes
from models import Courier, Order


def food_ready_at(order: Order) -> datetime:
    return order.placed_at + timedelta(minutes=order.restaurant.prep_minutes)


def estimate(courier: Courier, order: Order, now: datetime) -> tuple[datetime, datetime]:
    """(pickup, eta): the courier waits at the restaurant if the food isn't ready yet."""
    at_restaurant = now + timedelta(minutes=travel_minutes(courier.location, order.restaurant.location))
    pickup = max(at_restaurant, food_ready_at(order))
    eta = pickup + timedelta(minutes=travel_minutes(order.restaurant.location, order.address))
    return pickup, eta
