"""The hotel's rooms."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Room:
    number: str
    kind: str              # "double" or "suite"
    nightly_rate_cents: int


ROOMS = [
    Room("101", "double", 12000),
    Room("102", "double", 12000),
    Room("201", "suite", 26000),
]
