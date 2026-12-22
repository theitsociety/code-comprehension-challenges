"""Earliest-arrival journey planning, by scanning connections in departure order."""

from journeys import Journey
from stations import min_change
from timetable import Connection, Timetable


def earliest_arrival(timetable: Timetable, origin: str, destination: str, ready_at: int) -> Journey | None:
    arrival: dict[str, int] = {origin: ready_at}   # earliest known arrival per station
    reached_by: dict[str, Connection] = {}         # the connection that gave that arrival
    on_board: set[str] = set()                     # trains we can already be sitting on

    for c in timetable.connections():
        if c.departs < ready_at:
            continue
        if c.train in on_board:
            usable = True
        elif c.from_station in arrival:
            # Starting at the origin needs no change time; any other station does.
            change = min_change(c.from_station) if c.from_station in reached_by else 0
            usable = arrival[c.from_station] + change <= c.departs
        else:
            usable = False
        if not usable:
            continue
        on_board.add(c.train)
        if c.arrives < arrival.get(c.to_station, 24 * 60):
            arrival[c.to_station] = c.arrives
            reached_by[c.to_station] = c

    if destination not in reached_by:
        return None
    path = []
    station = destination
    while station != origin:
        connection = reached_by[station]
        path.append(connection)
        station = connection.from_station
    return Journey.from_connections(path[::-1])
