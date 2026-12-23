/** The transaction log: every transfer attempt, in order, with its outcome. */

export type Status = 'DONE' | 'FAILED';

export interface Entry {
  readonly id: string;
  readonly at: string; // ISO date and time, '2026-09-14T09:05'
  readonly source: string;
  readonly target: string;
  readonly amountCents: number;
  readonly status: Status;
  readonly note: string;
}

export class TransactionLog {
  readonly entries: Entry[] = [];

  add(at: string, source: string, target: string, amountCents: number, status: Status, note = ''): Entry {
    const id = `T${String(this.entries.length + 1).padStart(3, '0')}`;
    const entry: Entry = { id, at, source, target, amountCents, status, note };
    this.entries.push(entry);
    return entry;
  }

  forAccount(accountId: string): Entry[] {
    return this.entries.filter((entry) => entry.source === accountId || entry.target === accountId);
  }
}

/** '2026-09-14T09:05' -> '14 Sep 09:05' */
export function formatMoment(at: string): string {
  const [, day, month, , time] = new Date(`${at}Z`).toUTCString().split(' ');
  return `${day} ${month} ${time.slice(0, 5)}`;
}
