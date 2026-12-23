"""Formatting for exit receipts and the end-of-day report."""

from garage import Ticket


def duration(minutes: int) -> str:
    days, rest = divmod(minutes, 24 * 60)
    hours, mins = divmod(rest, 60)
    text = f"{hours}h{mins:02d}"
    return f"{days}d {text}" if days else text


def money(cents: int) -> str:
    return f"${cents / 100:.2f}"


def receipt_line(ticket: Ticket) -> str:
    return (f"#{ticket.number} {ticket.plate:8} {ticket.entered_at:%a %H:%M} -> {ticket.exited_at:%a %H:%M}"
            f"  {duration(ticket.minutes_parked()):>9}  {money(ticket.paid_cents):>7}")
