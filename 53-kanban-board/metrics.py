"""Flow metrics: how long cards take once someone starts on them."""

from datetime import timedelta

from cards import Card


def cycle_time(card: Card) -> timedelta | None:
    """From first entering In progress to entering Done; None while the card isn't finished."""
    started, finished = card.entered("In progress"), card.entered("Done")
    if started is None or finished is None:
        return None
    return finished - started


def average_cycle_time(cards: list[Card]) -> timedelta | None:
    times = [t for t in map(cycle_time, cards) if t is not None]
    if not times:
        return None
    return sum(times, timedelta()) / len(times)


def hours(delta: timedelta) -> str:
    return f"{delta.total_seconds() / 3600:.1f} h"
