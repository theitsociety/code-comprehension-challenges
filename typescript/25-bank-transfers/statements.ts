/** Account statements, built from the transaction log. */

import { type Account, money } from './accounts.ts';
import { formatMoment, type TransactionLog } from './txlog.ts';

export interface StatementLine {
  at: string;
  description: string;
  amountCents: number; // negative for money going out
  balanceCents: number;
}

/** Completed transfers in and out of the account, with a running balance. Failed attempts aren't shown. */
export function statementLines(account: Account, log: TransactionLog, openingCents: number): StatementLine[] {
  const lines: StatementLine[] = [];
  let balanceCents = openingCents;
  for (const entry of log.forAccount(account.id)) {
    if (entry.status !== 'DONE') continue;
    const outgoing = entry.source === account.id;
    const amountCents = outgoing ? -entry.amountCents : entry.amountCents;
    balanceCents += amountCents;
    const description = `${outgoing ? `to ${entry.target}` : `from ${entry.source}`} (${entry.id})`;
    lines.push({ at: entry.at, description, amountCents, balanceCents });
  }
  return lines;
}

export function render(account: Account, lines: readonly StatementLine[], openingCents: number): string {
  const column = (cents: number) => money(cents).padStart(12);
  return [
    `Statement for ${account.id} (${account.owner})`,
    `  ${'opening balance'.padEnd(38)} ${column(openingCents)}`,
    ...lines.map((line) => {
      const label = `${formatMoment(line.at)}  ${line.description.padEnd(24)}`;
      return `  ${label} ${column(line.amountCents)} ${column(line.balanceCents)}`;
    }),
    `  ${'closing balance'.padEnd(38)} ${column(account.balanceCents)}`,
  ].join('\n');
}
