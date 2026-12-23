"""Thursday to Saturday at the help desk, then Monday's 10:00 escalation run."""

from datetime import datetime

from tickets import HelpDesk


def when(at: datetime) -> str:
    return at.strftime("%a %H:%M")


def main() -> None:
    desk = HelpDesk()
    login = desk.open("Can't log in after password reset", "high", datetime(2026, 6, 4, 16, 0))
    outage = desk.open("Dashboard down for the whole team", "urgent", datetime(2026, 6, 5, 10, 0))
    desk.open("Invoice shows the wrong VAT number", "normal", datetime(2026, 6, 5, 15, 0))
    desk.open("Feature idea: dark mode", "low", datetime(2026, 6, 6, 11, 0))
    desk.open("Export to CSV times out", "high", datetime(2026, 6, 5, 16, 30))

    desk.answer(login.id, datetime(2026, 6, 5, 10, 30))
    desk.answer(outage.id, datetime(2026, 6, 5, 11, 15))

    print("Tickets:")
    for t in desk.tickets.values():
        answered = when(t.answered_at) if t.answered_at else "-"
        print(f"  {t.id}  {t.priority:7} opened {when(t.opened_at)}  due {when(t.due_at)}  "
              f"answered {answered:9}  {t.subject}")

    now = datetime(2026, 6, 8, 10, 0)
    print(f"\nEscalation run at {when(now)}:")
    escalated = desk.escalate_overdue(now)
    for t in escalated:
        print(f"  {t.id} missed its deadline ({when(t.due_at)}) -> now {t.priority}, assigned to {t.assignee}")
    if not escalated:
        print("  nothing to escalate")

    print("\nStill waiting for an answer:")
    for t in desk.waiting():
        print(f"  {t.id}  due {when(t.due_at)}  {t.assignee}")


if __name__ == "__main__":
    main()
