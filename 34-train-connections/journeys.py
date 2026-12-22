"""A journey is a list of legs: one leg per train you sit on."""

from dataclasses import dataclass

from stations import name
from timetable import Connection, format_time


@dataclass(frozen=True)
class Leg:
    train: str
    board: str
    alight: str
    departs: int
    arrives: int


@dataclass
class Journey:
    legs: list[Leg]

    @classmethod
    def from_connections(cls, connections: list[Connection]) -> "Journey":
        """Joins consecutive connections of the same train into one leg."""
        legs: list[Leg] = []
        for c in connections:
            if legs and legs[-1].train == c.train:
                last = legs[-1]
                legs[-1] = Leg(c.train, last.board, c.to_station, last.departs, c.arrives)
            else:
                legs.append(Leg(c.train, c.from_station, c.to_station, c.departs, c.arrives))
        return cls(legs)

    @property
    def arrives(self) -> int:
        return self.legs[-1].arrives

    def render(self) -> str:
        first, last = self.legs[0], self.legs[-1]
        changes = len(self.legs) - 1
        out = [
            f"{name(first.board)} {format_time(first.departs)} -> {name(last.alight)} "
            f"{format_time(last.arrives)}, {changes} change{'s' if changes != 1 else ''}"
        ]
        for leg in self.legs:
            out.append(
                f"  {leg.train:7} {name(leg.board):12} {format_time(leg.departs)} -> "
                f"{name(leg.alight):12} {format_time(leg.arrives)}"
            )
        return "\n".join(out)
