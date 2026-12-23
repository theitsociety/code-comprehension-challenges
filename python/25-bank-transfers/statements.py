"""Account statements, built from the transaction log."""

from dataclasses import dataclass
from datetime import datetime

from accounts import Account, money
from txlog import TransactionLog


@dataclass
class StatementLine:
    at: datetime
    description: str
    amount_cents: int  # negative for money going out
    balance_cents: int


def statement_lines(account: Account, log: TransactionLog, opening_cents: int) -> list[StatementLine]:
    """Completed transfers in and out of the account, with a running balance. Failed attempts aren't shown."""
    lines = []
    balance = opening_cents
    for entry in log.for_account(account.id):
        if entry.status != "DONE":
            continue
        outgoing = entry.source == account.id
        amount = -entry.amount_cents if outgoing else entry.amount_cents
        balance += amount
        other = entry.target if outgoing else entry.source
        lines.append(StatementLine(entry.at, f"{'to' if outgoing else 'from'} {other} ({entry.id})", amount, balance))
    return lines


def render(account: Account, lines: list[StatementLine], opening_cents: int) -> str:
    out = [f"Statement for {account.id} ({account.owner})", f"  {'opening balance':38} {money(opening_cents):>12}"]
    for line in lines:
        out.append(f"  {line.at:%d %b %H:%M}  {line.description:24} {money(line.amount_cents):>12} {money(line.balance_cents):>12}")
    out.append(f"  {'closing balance':38} {money(account.balance_cents):>12}")
    return "\n".join(out)
