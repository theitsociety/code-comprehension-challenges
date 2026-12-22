"""Pay rules for hourly staff."""

OVERTIME_AFTER = 40.0     # hours per week at the normal rate
OVERTIME_RATE = 1.5
WEEKEND_RATE = 1.25


def rate_multiplier(on_weekend: bool, overtime: bool) -> float:
    """Overtime and weekend rates don't stack: the higher one wins."""
    multiplier = 1.0
    if on_weekend:
        multiplier = max(multiplier, WEEKEND_RATE)
    if overtime:
        multiplier = max(multiplier, OVERTIME_RATE)
    return multiplier
