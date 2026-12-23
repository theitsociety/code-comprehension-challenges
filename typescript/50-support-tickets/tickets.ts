/** The help desk: open tickets, answer them, escalate the ones that missed their SLA. */

import { ESCALATES_TO, isBreached, type Priority, responseDue } from './sla.ts';

export interface Ticket {
  readonly id: string;
  subject: string;
  priority: Priority;
  openedAt: Date;
  dueAt: Date;
  answeredAt: Date | null;
  assignee: string;
  escalated: boolean;
}

export class HelpDesk {
  readonly tickets = new Map<string, Ticket>();
  private nextId = 101;

  open(subject: string, priority: Priority, at: Date): Ticket {
    const ticket: Ticket = {
      id: `T-${this.nextId++}`,
      subject,
      priority,
      openedAt: at,
      dueAt: responseDue(priority, at),
      answeredAt: null,
      assignee: 'support queue',
      escalated: false,
    };
    this.tickets.set(ticket.id, ticket);
    return ticket;
  }

  answer(ticketId: string, at: Date): void {
    const ticket = this.tickets.get(ticketId);
    if (!ticket) {
      throw new Error(`no ticket ${ticketId}`);
    }
    ticket.answeredAt ??= at;
  }

  /** Unanswered tickets past their deadline go up one priority, to the team lead. */
  escalateOverdue(now: Date): Ticket[] {
    const escalated: Ticket[] = [];
    for (const ticket of this.tickets.values()) {
      if (ticket.answeredAt === null && !ticket.escalated && isBreached(ticket.dueAt, null, now)) {
        ticket.priority = ESCALATES_TO[ticket.priority];
        ticket.assignee = 'team lead';
        ticket.escalated = true;
        escalated.push(ticket);
      }
    }
    return escalated;
  }

  /** Unanswered tickets, most urgent deadline first. */
  waiting(): Ticket[] {
    return [...this.tickets.values()]
      .filter((t) => t.answeredAt === null)
      .sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime());
  }
}
