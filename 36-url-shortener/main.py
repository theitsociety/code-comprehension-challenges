"""A week of short links for a community group."""

from datetime import datetime

from links import AliasTaken, LinkNotFound, LinkStore
from stats import click_report


def visit(store: LinkStore, code: str, now: datetime) -> None:
    try:
        print(f"  {now:%a %H:%M} go/{code} -> {store.resolve(code, now)}")
    except LinkNotFound:
        print(f"  {now:%a %H:%M} go/{code} -> not found or expired")


def create(store: LinkStore, target: str, now: datetime, **options) -> None:
    try:
        link = store.shorten(target, now, **options)
        print(f"created go/{link.code} -> {link.target}")
    except AliasTaken as e:
        print(f"alias go/{e} is already taken")


def main() -> None:
    store = LinkStore()
    monday = datetime(2026, 3, 2, 9, 0)

    create(store, "https://itsociety.org/events/winter-dinner-2026", monday, alias="dinner")
    create(store, "https://docs.python.org/3/library/dataclasses.html", monday)
    create(store, "https://itsociety.org/forms/volunteer-signup", monday,
           alias="volunteer", expires=datetime(2026, 3, 4, 18, 0))

    print("\nclicks:")
    visit(store, "dinner", datetime(2026, 3, 2, 10, 15))
    visit(store, "Dinner", datetime(2026, 3, 2, 12, 40))
    visit(store, "DINNER", datetime(2026, 3, 3, 8, 5))
    visit(store, "rs", datetime(2026, 3, 3, 9, 30))
    visit(store, "volunteer", datetime(2026, 3, 4, 17, 59))
    visit(store, "volunteer", datetime(2026, 3, 4, 18, 0))

    # Another team shares a photo album for the same evening.
    print()
    create(store, "https://photos.example.com/albums/dinner-night", datetime(2026, 3, 5, 11, 0), alias="Dinner")
    create(store, "https://itsociety.org/about", datetime(2026, 3, 5, 11, 5), alias="about-us")
    create(store, "https://itsociety.org/forms/volunteer-v2", datetime(2026, 3, 5, 11, 10), alias="volunteer")

    print("\nclicks:")
    visit(store, "dinner", datetime(2026, 3, 6, 19, 0))

    print("\nreport:")
    for line in click_report(store.all_links(), datetime(2026, 3, 7, 9, 0)):
        print(" ", line)


if __name__ == "__main__":
    main()
