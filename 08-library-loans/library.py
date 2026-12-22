"""The loan desk: members, the books they hold, borrowing and returning."""

from dataclasses import dataclass
from datetime import date, timedelta

from fees import late_fee_cents

LOAN_DAYS = 14
MAX_LOANS = 3


@dataclass
class Loan:
    title: str
    due: date


class Member:
    def __init__(self, member_id: str, name: str, loans: list[Loan] = []):
        """`loans` is only passed when importing a member from the old system."""
        self.member_id = member_id
        self.name = name
        self.loans = loans
        self.fees_cents = 0


class LoanRefused(Exception):
    pass


class Library:
    def __init__(self, titles: list[str]):
        self.on_shelf = set(titles)

    def borrow(self, member: Member, title: str, on: date) -> Loan:
        if title not in self.on_shelf:
            raise LoanRefused(f"{title} is not on the shelf")
        if len(member.loans) >= MAX_LOANS:
            raise LoanRefused(f"{member.name} already has {MAX_LOANS} books")
        loan = Loan(title, due=on + timedelta(days=LOAN_DAYS))
        member.loans.append(loan)
        self.on_shelf.remove(title)
        return loan

    def give_back(self, member: Member, title: str, on: date) -> int:
        """Returns the book to the shelf and charges any late fee. Returns the fee."""
        loan = next(loan for loan in member.loans if loan.title == title)
        member.loans.remove(loan)
        self.on_shelf.add(title)
        fee = late_fee_cents(loan.due, on)
        member.fees_cents += fee
        return fee
