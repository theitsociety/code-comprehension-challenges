"""Boarding groups and the order people are called to the gate."""

from passengers import Passenger

WINDOW = ("A", "F")


def group_for(passenger: Passenger) -> int:
    """1 business, 2 platinum/gold, 3 silver, 4 window seats, 5 everyone else."""
    if passenger.cabin == "business":
        return 1
    if passenger.status in ("platinum", "gold"):
        return 2
    if passenger.status == "silver":
        return 3
    if passenger.seat.endswith(WINDOW):
        return 4
    return 5


def row_of(seat: str) -> int:
    return int(seat[:-1])


def boarding_order(passes: list) -> list:
    """By group; within a group, back rows first."""
    return sorted(passes, key=lambda p: (p.group, -row_of(p.seat), p.seat))
