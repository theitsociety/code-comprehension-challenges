"""The subscriber list: sign up, confirm from the email link, unsubscribe."""

from dataclasses import dataclass
from datetime import date


@dataclass
class Subscriber:
    email: str
    name: str
    sections: set[str]
    signed_up: date
    confirmed: bool = False
    unsubscribed: bool = False


class SubscriberList:
    def __init__(self) -> None:
        self._by_email: dict[str, Subscriber] = {}

    def subscribe(self, email: str, name: str, sections: set[str], on: date) -> Subscriber:
        key = email.strip().lower()
        existing = self._by_email.get(key)
        if existing is not None:
            # Signing up again re-activates the address and adds the new sections.
            existing.unsubscribed = False
            existing.sections |= sections
            return existing
        subscriber = Subscriber(key, name, set(sections), on)
        self._by_email[key] = subscriber
        return subscriber

    def confirm(self, email: str) -> None:
        self._by_email[email.strip().lower()].confirmed = True

    def unsubscribe(self, email: str) -> bool:
        """Returns False when the address isn't on the list (an old or forwarded link)."""
        subscriber = self._by_email.get(email.strip())
        if subscriber is None:
            return False
        subscriber.unsubscribed = True
        return True

    def all(self) -> list[Subscriber]:
        return list(self._by_email.values())
