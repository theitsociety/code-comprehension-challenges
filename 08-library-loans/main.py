"""A few weeks at the loan desk."""

from datetime import date

from library import Library, LoanRefused, Member


def try_borrow(library: Library, member: Member, title: str, on: date) -> None:
    try:
        loan = library.borrow(member, title, on)
        print(f"{on}  {member.name} borrows {title}, due {loan.due}")
    except LoanRefused as e:
        print(f"{on}  {member.name} can't borrow {title}: {e}")


def main() -> None:
    library = Library(["Dune", "Emma", "Hamlet", "Ulysses", "Beloved"])
    ana = Member("M-101", "Ana")
    ben = Member("M-102", "Ben")

    try_borrow(library, ana, "Dune", date(2026, 4, 1))
    try_borrow(library, ana, "Emma", date(2026, 4, 1))
    try_borrow(library, ben, "Hamlet", date(2026, 4, 3))
    try_borrow(library, ben, "Ulysses", date(2026, 4, 3))
    try_borrow(library, ben, "Dune", date(2026, 4, 3))

    fee = library.give_back(ana, "Dune", date(2026, 4, 18))
    print(f"2026-04-18  Ana returns Dune, late fee ${fee / 100:.2f}")

    print("\nBooks on loan:")
    for member in (ana, ben):
        titles = ", ".join(loan.title for loan in member.loans) or "-"
        print(f"  {member.name}: {titles}  (fees owed ${member.fees_cents / 100:.2f})")
    print(f"On the shelf: {', '.join(sorted(library.on_shelf))}")


if __name__ == "__main__":
    main()
