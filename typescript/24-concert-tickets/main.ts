/** Sale day for a 20-ticket club show: presale from 10:00, general sale from 12:00. */

import { BoxOffice } from './box-office.ts';
import { CLOCK, formatTime, SALE_START, timeOf } from './clock.ts';
import { type SaleConfig, SaleError } from './sale.ts';
import { SoldOut, TicketPool } from './tickets.ts';

const CONFIG: SaleConfig = {
  presaleOpens: SALE_START,
  generalOpens: timeOf(12),
  presaleCodes: new Set(['FAN-2026']),
  perCustomerLimit: 4,
  holdMinutes: 10,
};

// after: minutes since the previous step
type Step = { after: number; customer: string } & (
  | { action: 'request'; quantity: number; code?: string }
  | { action: 'checkout'; holdId: string }
);

const TIMELINE: Step[] = [
  { after: 0, customer: 'Ana', action: 'request', quantity: 2, code: 'FAN-2026' },
  { after: 4, customer: 'Ana', action: 'checkout', holdId: 'H1' },
  { after: 1, customer: 'Ben', action: 'request', quantity: 2 },
  { after: 15, customer: 'Cleo', action: 'request', quantity: 4, code: 'FAN-2026' },
  { after: 3, customer: 'Cleo', action: 'checkout', holdId: 'H2' },
  { after: 102, customer: 'Ben', action: 'request', quantity: 4 },
  { after: 1, customer: 'Dan', action: 'request', quantity: 3 },
  { after: 4, customer: 'Ben', action: 'checkout', holdId: 'H3' },
  { after: 2, customer: 'Ana', action: 'request', quantity: 3 },
  { after: 10, customer: 'Eve', action: 'request', quantity: 4 },
];

function main(): void {
  const office = new BoxOffice(CONFIG, new TicketPool(20));
  for (const step of TIMELINE) {
    CLOCK.advance(step.after);
    const label = `${formatTime(CLOCK.now())}  ${step.customer.padEnd(5)}`;
    try {
      if (step.action === 'request') {
        const hold = office.request(step.customer, step.quantity, step.code);
        console.log(`${label} holds ${hold.quantity} (${hold.id}, held until ${formatTime(hold.expiresAt)})`);
      } else {
        office.checkout(step.holdId);
        console.log(`${label} pays for ${step.holdId}`);
      }
    } catch (error) {
      if (!(error instanceof SaleError || error instanceof SoldOut)) throw error;
      console.log(`${label} ${step.action} refused: ${error.message}`);
    }
  }

  const { sold, held, total } = office.pool;
  console.log(`\nend of day: sold ${sold}, held ${held}, available ${office.pool.available()} of ${total}`);
  for (const [customer, count] of office.bought) {
    console.log(`  ${customer.padEnd(5)} bought ${count}`);
  }
}

main();
