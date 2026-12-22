"""The timetable, stored as connections: one train going from one station to the next stop.
Times are minutes after midnight."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Connection:
    train: str
    from_station: str
    to_station: str
    departs: int
    arrives: int


def parse_time(text: str) -> int:
    hours, minutes = text.split(":")
    return int(hours) * 60 + int(minutes)


def format_time(minutes: int) -> str:
    return f"{minutes // 60:02d}:{minutes % 60:02d}"


class Timetable:
    def __init__(self) -> None:
        self._trains: dict[str, list[Connection]] = {}
        self._sorted: list[Connection] | None = None

    def add_train(self, train: str, stops: list[tuple[str, str | None, str | None]]) -> None:
        """`stops` is (station, arrival, departure) in order; the first stop has no arrival, the last no departure."""
        connections = []
        for (here, _, departs), (there, arrives, _) in zip(stops, stops[1:]):
            connections.append(Connection(train, here, there, parse_time(departs), parse_time(arrives)))
        self._trains[train] = connections
        self._sorted = None

    def cancel(self, train: str) -> bool:
        return self._trains.pop(train, None) is not None

    def trains(self) -> list[str]:
        return sorted(self._trains)

    def connections(self) -> list[Connection]:
        """Every connection, ordered by departure time: the order the planner scans them in."""
        if self._sorted is None:
            everything = [c for connections in self._trains.values() for c in connections]
            self._sorted = sorted(everything, key=lambda c: (c.departs, c.arrives))
        return self._sorted
