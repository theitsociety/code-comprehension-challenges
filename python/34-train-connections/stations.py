"""Stations of the network and how long you need to change trains at each one."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Station:
    code: str
    name: str
    min_change: int  # minutes needed to get from one platform to another


STATIONS = {
    s.code: s
    for s in [
        Station("HC", "Harbor City", 5),
        Station("MB", "Millbrook", 5),
        Station("RT", "Riverton", 6),
        Station("LS", "Lakeside", 3),
        Station("SU", "Summit", 4),
    ]
}


def name(code: str) -> str:
    return STATIONS[code].name


def min_change(code: str) -> int:
    return STATIONS[code].min_change
