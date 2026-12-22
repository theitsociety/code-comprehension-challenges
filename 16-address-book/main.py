"""Imports contacts from a laptop and a phone, merges the duplicates, then runs a few searches."""

from address_book import AddressBook
from contacts import Contact

LAPTOP = [
    Contact("Ana Lima", "ana.lima@example.com", "+1 (415) 555-0101", {"family"}),
    Contact("Ben Ortiz", "ben@ortiz.dev", "", {"work"}),
    Contact("Chloe Park", "", "415.555.0199", {"gym"}),
    Contact("Dana Reyes", "dana.reyes@acme.io", "", {"work"}),
]

PHONE = [
    Contact("Chloe Park", "", "(415) 555-0199", {"friends"}),
    Contact("Ben Carter", "", "+1 212 555 0172", {"family"}),
    Contact("Ana Lima", "Ana.Lima@example.com", "", {"friends"}),
    Contact("Ben Ortiz", "ben@ortiz.dev", "+1 212 555 0144"),
]


def show(contacts: list[Contact]) -> None:
    for c in contacts:
        tags = ", ".join(sorted(c.tags))
        print(f"  {c.name:11} {c.email or '-':21} {c.phone or '-':18} [{tags}]")


def main() -> None:
    book = AddressBook()
    for contact in LAPTOP + PHONE:
        book.add(contact)
    print(f"imported {len(book.contacts)} contacts")

    merged = book.merge_duplicates()
    print(f"merged {len(merged)} duplicates: {', '.join(merged)}")
    print(f"\naddress book ({len(book.contacts)} contacts):")
    show(book.sorted_by_name())

    for query in ["chloe", "ben work", "lima family"]:
        results = book.search(query)
        print(f"\nsearch {query!r}: {len(results)} found")
        show(results)


if __name__ == "__main__":
    main()
