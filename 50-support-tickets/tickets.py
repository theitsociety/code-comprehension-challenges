"""The help desk: open tickets, answer them, escalate the ones that missed their SLA."""

import itertools
from dataclasses import dataclass
from datetime import datetime

from sla import ESCALATES_TO, is_breached, response_due


@dataclass
class Ticket:
    id: str
    subject: str
    priority: str
    opened_at: datetime
    due_at: datetime
    answered_at: datetime | None = None
    assignee: str = "support queue"
    escalated: bool = False


class HelpDesk:
    def __init__(self) -> None:
        self.tickets: dict[str, Ticket] = {}
        self._ids = itertools.count(101)

    def open(self, subject: str, priority: str, at: datetime) -> Ticket:
        ticket = Ticket(f"T-{next(self._ids)}", subject, priority, at, response_due(priority, at))
        self.tickets[ticket.id] = ticket
        return ticket

    def answer(self, ticket_id: str, at: datetime) -> None:
        ticket = self.tickets[ticket_id]
        if ticket.answered_at is None:
            ticket.answered_at = at

    def escalate_overdue(self, now: datetime) -> list[Ticket]:
        """Unanswered tickets past their deadline go up one priority, to the team lead."""
        escalated = []
        for ticket in self.tickets.values():
            if ticket.answered_at is None and not ticket.escalated and is_breached(ticket.due_at, None, now):
                ticket.priority = ESCALATES_TO[ticket.priority]
                ticket.assignee = "team lead"
                ticket.escalated = True
                escalated.append(ticket)
        return escalated

    def waiting(self) -> list[Ticket]:
        """Unanswered tickets, most urgent deadline first."""
        return sorted((t for t in self.tickets.values() if t.answered_at is None), key=lambda t: t.due_at)
