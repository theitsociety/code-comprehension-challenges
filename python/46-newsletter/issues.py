"""Who gets a weekly issue, and who is still waiting to confirm."""

from dataclasses import dataclass
from datetime import date, timedelta

from subscribers import Subscriber, SubscriberList

CONFIRM_WITHIN = timedelta(days=7)  # unconfirmed sign-ups expire after a week


@dataclass
class Issue:
    number: int
    send_on: date
    sections: set[str]


def is_active(subscriber: Subscriber) -> bool:
    return subscriber.confirmed and not subscriber.unsubscribed


def recipients(issue: Issue, subscribers: SubscriberList) -> list[Subscriber]:
    """Active subscribers who follow at least one section in this issue, sorted by email."""
    chosen = [s for s in subscribers.all() if is_active(s) and s.sections & issue.sections]
    return sorted(chosen, key=lambda s: s.email)


def awaiting_confirmation(subscribers: SubscriberList, on: date) -> list[Subscriber]:
    """Sign-ups that haven't clicked the confirm link yet and haven't expired."""
    return [
        s for s in subscribers.all()
        if not s.confirmed and not s.unsubscribed and on - s.signed_up <= CONFIRM_WITHIN
    ]
