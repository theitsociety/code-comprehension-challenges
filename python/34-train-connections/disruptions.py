"""Notices from the operations team, e.g. "CANCEL IC 101" or "EXTRA RE 905 MB 09:45 SU 10:30"."""

from timetable import Timetable


def apply_notice(timetable: Timetable, notice: str) -> str:
    """Changes the timetable and returns a line for the passenger information screens."""
    words = notice.split()
    action, train = words[0].upper(), " ".join(words[1:3])
    if action == "CANCEL":
        if not timetable.cancel(train):
            return f"{train}: not in the timetable, notice ignored"
        return f"{train} is cancelled today"
    if action == "EXTRA":
        rest = words[3:]
        if len(rest) < 4 or len(rest) % 2:
            raise ValueError(f"bad notice: {notice!r}")
        pairs = list(zip(rest[::2], rest[1::2]))  # (station, time)
        stops = [(pairs[0][0], None, pairs[0][1])]
        stops += [(station, time, time) for station, time in pairs[1:-1]]
        stops.append((pairs[-1][0], pairs[-1][1], None))
        timetable.add_train(train, stops)
        return f"extra train {train} added"
    raise ValueError(f"unknown notice: {notice!r}")
