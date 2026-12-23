/** Two days of transfers at a small bank (daily limit $1,000 per account). */

import { Account, money } from './accounts.ts';
import { DailyLimits } from './limits.ts';
import { render, statementLines } from './statements.ts';
import { TransferService } from './transfers.ts';
import { formatMoment, TransactionLog } from './txlog.ts';

const NORA = new Account('A-100', 'Nora', 2_500_00);
const ACCOUNTS = [
  NORA,
  new Account('A-200', 'Omar', 800_00),
  new Account('A-300', 'Pia', 1_200_00, { frozen: true }), // under review after a reported card theft
  new Account('A-400', 'Rui', 300_00),
];

const TRANSFERS: [source: string, target: string, cents: number, at: string][] = [
  ['A-100', 'A-200', 450_00, '2026-09-14T09:05'],
  ['A-200', 'A-400', 120_00, '2026-09-14T10:30'],
  ['A-100', 'A-300', 300_00, '2026-09-14T11:15'],
  ['A-100', 'A-400', 600_00, '2026-09-14T13:40'],
  ['A-400', 'A-200', 950_00, '2026-09-15T07:30'],
  ['A-100', 'A-400', 600_00, '2026-09-15T08:00'],
];

function totalDeposits(): number {
  return ACCOUNTS.reduce((sum, account) => sum + account.balanceCents, 0);
}

function main(): void {
  const opening = ACCOUNTS.map((account) => account.balanceCents);
  const openingTotal = totalDeposits();
  const log = new TransactionLog();
  const accounts = new Map(ACCOUNTS.map((account) => [account.id, account]));
  const service = new TransferService(accounts, new DailyLimits(1_000_00), log);

  for (const [source, target, cents, at] of TRANSFERS) {
    service.transfer(source, target, cents, at);
  }

  console.log('transaction log:');
  for (const e of log.entries) {
    const route = `${e.source} -> ${e.target} ${money(e.amountCents).padStart(10)}`;
    console.log(`  ${e.id} ${formatMoment(e.at)}  ${route}  ${e.status.padEnd(6)} ${e.note}`);
  }

  console.log();
  console.log(render(NORA, statementLines(NORA, log, opening[0]), opening[0]));

  console.log('\nbalances:');
  ACCOUNTS.forEach((account, i) => {
    const [before, after] = [opening[i], account.balanceCents].map((cents) => money(cents).padStart(10));
    console.log(`  ${account.id} ${account.owner.padEnd(5)} ${before} -> ${after}`);
  });
  console.log(`  total deposits ${money(openingTotal)} -> ${money(totalDeposits())}`);
}

main();
