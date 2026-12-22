"""Temporary holds: keep a temperature until the schedule's next change."""

from dataclasses import dataclass
from datetime import datetime

from schedule import Segment, WeeklySchedule


@dataclass(frozen=True)
class Hold:
    temp: float
    start: datetime
    until: datetime


def hold_until_next_change(schedule: WeeklySchedule, temp: float, now: datetime) -> Hold:
    return Hold(temp, now, schedule.next_change(now))


def apply_hold(segments: list[Segment], hold: Hold) -> list[Segment]:
    """Replaces the part of the day covered by the hold."""
    result = []
    for seg in segments:
        start, end = max(seg.start, hold.start), min(seg.end, hold.until)
        if start >= end:
            result.append(seg)
            continue
        if seg.start < start:
            result.append(Segment(seg.start, start, seg.temp, seg.source))
        result.append(Segment(start, end, hold.temp, "hold"))
        if end < seg.end:
            result.append(Segment(end, seg.end, seg.temp, seg.source))
    return result
