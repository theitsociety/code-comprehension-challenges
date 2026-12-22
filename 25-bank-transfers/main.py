"""Two days of transfers at a small bank (daily limit $1,000 per account)."""

from datetime import datetime

from accounts import Account, money
from limits import DailyLimits
from statements import render, statement_lines
from transfers import TransferService
from txlog import TransactionLog

ACCOUNTS = [
    Account("A-100", "Nora", 2_500_00),
    Account("A-200", "Omar", 800_00),
    Account("A-300", "Pia", 1_200_00, frozen=True),  # under review after a reported card theft
    Account("A-400", "Rui", 300_00),
]

TRANSFERS = [
    ("A-100", "A-200", 450_00, datetime(2026, 9, 14, 9, 5)),
    ("A-200", "A-400", 120_00, datetime(2026, 9, 14, 10, 30)),
    ("A-100", "A-300", 300_00, datetime(2026, 9, 14, 11, 15)),
    ("A-100", "A-400", 600_00, datetime(2026, 9, 14, 13, 40)),
    ("A-400", "A-200", 950_00, datetime(2026, 9, 15, 7, 30)),
    ("A-100", "A-400", 600_00, datetime(2026, 9, 15, 8, 0)),
]


def main() -> None:
    accounts = {a.id: a for a in ACCOUNTS}
    opening = {a.id: a.balance_cents for a in ACCOUNTS}
    log = TransactionLog()
    service = TransferService(accounts, DailyLimits(1_000_00), log)

    for source, target, cents, at in TRANSFERS:
        service.transfer(source, target, cents, at)

    print("transaction log:")
    for e in log.entries:
        print(f"  {e.id} {e.at:%d %b %H:%M}  {e.source} -> {e.target} {money(e.amount_cents):>10}  {e.status:6} {e.note}")

    print()
    nora = accounts["A-100"]
    print(render(nora, statement_lines(nora, log, opening["A-100"]), opening["A-100"]))

    print("\nbalances:")
    for a in ACCOUNTS:
        print(f"  {a.id} {a.owner:5} {money(opening[a.id]):>10} -> {money(a.balance_cents):>10}")
    print(f"  total deposits {money(sum(opening.values()))} -> {money(sum(a.balance_cents for a in ACCOUNTS))}")


if __name__ == "__main__":
    main()
