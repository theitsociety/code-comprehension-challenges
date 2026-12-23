"""Contact records and the helpers that decide when two records are the same person."""

from dataclasses import dataclass, field


@dataclass
class Contact:
    name: str
    email: str = ""
    phone: str = ""
    tags: set[str] = field(default_factory=set)

    def searchable_text(self) -> str:
        """Everything a search can match on, in lower case."""
        return " ".join([self.name, self.email, *sorted(self.tags)]).lower()

    def merge_from(self, other: "Contact") -> None:
        """Fills in what this record is missing from a duplicate of it."""
        self.email = self.email or other.email
        self.phone = self.phone or other.phone
        self.tags |= other.tags


def normalize_phone(phone: str) -> str:
    """'+1 (415) 555-0101' and '415.555.0101' both become '4155550101'."""
    digits = "".join(ch for ch in phone if ch.isdigit())
    return digits[-10:]


def duplicate_key(contact: Contact) -> str:
    """Same email means same person; without an email, the same phone number does."""
    if contact.email:
        return contact.email.strip().lower()
    return normalize_phone(contact.phone) or contact.name.lower()
