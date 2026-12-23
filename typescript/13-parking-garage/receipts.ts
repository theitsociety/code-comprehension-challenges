/** Formatting for exit receipts and the end-of-day report. */

import type { Ticket } from './garage.ts';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Weekday and time, e.g. "Tue 08:30". */
function dayAndTime(at: Date): string {
  return `${WEEKDAYS[at.getUTCDay()]} ${at.toISOString().slice(11, 16)}`;
}

export function duration(minutes: number): string {
  const days = Math.floor(minutes / (24 * 60));
  const hours = Math.floor((minutes % (24 * 60)) / 60);
  const text = `${hours}h${String(minutes % 60).padStart(2, '0')}`;
  return days > 0 ? `${days}d ${text}` : text;
}

export function money(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function receiptLine(ticket: Ticket): string {
  const exit = ticket.exitedAt ? dayAndTime(ticket.exitedAt) : 'still parked';
  const time = duration(ticket.minutesParked()).padStart(9);
  const paid = money(ticket.paidCents ?? 0).padStart(7);
  return `#${ticket.number} ${ticket.plate.padEnd(8)} ${dayAndTime(ticket.enteredAt)} -> ${exit}  ${time}  ${paid}`;
}
