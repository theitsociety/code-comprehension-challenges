"""First-response targets per priority, in business hours."""

from datetime import datetime

from business_hours import add_business_hours

RESPONSE_HOURS = {"urgent": 2, "high": 4, "normal": 8, "low": 16}
ESCALATES_TO = {"low": "normal", "normal": "high", "high": "urgent", "urgent": "urgent"}


def response_due(priority: str, opened_at: datetime) -> datetime:
    if priority not in RESPONSE_HOURS:
        raise ValueError(f"unknown priority {priority!r}")
    return add_business_hours(opened_at, RESPONSE_HOURS[priority])


def is_breached(due_at: datetime, answered_at: datetime | None, now: datetime) -> bool:
    """True if nobody answered before the deadline."""
    if answered_at is not None:
        return answered_at > due_at
    return now > due_at
