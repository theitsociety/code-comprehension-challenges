/** One morning in Lena's wallet. */

import { amountToReceive, ExchangeDesk, type Quote, QuoteExpired, rateOf } from './exchange.ts';
import { type Currency, fmt } from './money.ts';
import { RateBook } from './rates.ts';
import { clock } from './statement.ts';
import { Wallet } from './wallet.ts';

function at(hour: number, minute: number, second = 0): Date {
  return new Date(Date.UTC(2026, 10, 3, hour, minute, second));
}

function describeQuote(q: Quote): string {
  const exchange = `${fmt(q.amount, q.source)} -> ${fmt(amountToReceive(q), q.target)}`;
  return `${q.id}: ${exchange} (rate ${rateOf(q).toFixed(4)}, fee ${fmt(q.fee, q.source)}`;
}

function main(): void {
  const book = new RateBook({ EUR: 0.92, GBP: 0.79, JPY: 151.2 }, at(9, 0));
  const desk = new ExchangeDesk(book);
  const lena = new Wallet('Lena');
  lena.deposit(1000_00, 'USD', at(10, 0));

  const q1 = desk.quote('USD', 'EUR', 500_00, at(10, 5));
  console.log(`${describeQuote(q1)}, valid until ${clock(q1.expiresAt)})`);

  book.publish({ EUR: 0.915, JPY: 150.8 }, at(10, 5, 20));
  console.log(`rates updated at ${clock(book.updatedAt)}`);

  const got = desk.confirm(lena, q1.id, at(10, 5, 40));
  console.log(`${q1.id} confirmed at 10:05:40: received ${fmt(got, 'EUR')}`);

  const q2 = desk.quote('EUR', 'JPY', 200_00, at(10, 20));
  console.log(`${describeQuote(q2)})`);
  desk.confirm(lena, q2.id, at(10, 20, 15));

  const q3 = desk.quote('USD', 'GBP', 100_00, at(10, 30));
  try {
    desk.confirm(lena, q3.id, at(10, 31, 30));
  } catch (error) {
    if (!(error instanceof QuoteExpired)) {
      throw error;
    }
    console.log(`${q3.id} not confirmed: ${error.message}`);
  }

  const currencies: Currency[] = ['USD', 'EUR', 'JPY'];
  for (const currency of currencies) {
    console.log(`\n${currency} statement`);
    for (const row of lena.statement.render(currency)) {
      console.log(`  ${row}`);
    }
  }
}

main();
