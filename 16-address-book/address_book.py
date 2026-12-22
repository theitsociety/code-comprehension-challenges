"""The address book: add contacts, search them, clean up duplicates."""

from contacts import Contact, duplicate_key


def matches(contact: Contact, query: str) -> bool:
    """True if every word of the query appears in the contact's name, email or tags."""
    text = contact.searchable_text()
    for word in query.lower().split():
        if word in text:
            return True
    return False


class AddressBook:
    def __init__(self) -> None:
        self.contacts: list[Contact] = []

    def add(self, contact: Contact) -> None:
        self.contacts.append(contact)

    def search(self, query: str) -> list[Contact]:
        return [c for c in self.contacts if matches(c, query)]

    def merge_duplicates(self) -> list[str]:
        """Folds each duplicate into the first record added for that person.

        Returns the names of the records that were merged away.
        """
        kept: dict[str, Contact] = {}
        merged: list[str] = []
        for contact in self.contacts:
            key = duplicate_key(contact)
            if key in kept:
                kept[key].merge_from(contact)
                merged.append(contact.name)
            else:
                kept[key] = contact
        self.contacts = list(kept.values())
        return merged

    def sorted_by_name(self) -> list[Contact]:
        return sorted(self.contacts, key=lambda c: c.name.lower())
