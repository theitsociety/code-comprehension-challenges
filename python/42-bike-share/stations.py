"""Docking stations. Each dock holds one bike."""

from dataclasses import dataclass, field


class NoBikes(Exception):
    pass


class StationFull(Exception):
    pass


@dataclass
class Station:
    name: str
    capacity: int
    bikes: list[str] = field(default_factory=list)

    def free_docks(self) -> int:
        return self.capacity - len(self.bikes)

    def take_bike(self) -> str:
        if not self.bikes:
            raise NoBikes(self.name)
        return self.bikes.pop(0)

    def dock(self, bike: str) -> None:
        if self.free_docks() <= 0:
            raise StationFull(self.name)
        self.bikes.append(bike)
