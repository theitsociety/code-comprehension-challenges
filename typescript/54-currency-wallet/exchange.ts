/** Quote, then confirm: the rate and fee are locked for QUOTE_TTL_MS. */

import { type Currency, plain, toMinor, toUnits } from './money.ts';
import type { RateBook, Rates } from './rates.ts';
import { clock } from './statement.ts';
import type { Wallet } from './wallet.ts';

const QUOTE_TTL_MS = 60_000;
const FEE_RATE = 0.005;
const MIN_FEE: Record<Currency, number> = { USD: 100, EUR: 100, GBP: 100, JPY: 150 }; // in the minor unit

export class QuoteExpired extends Error {}

export interface Quote {
  id: string;
  source: Currency;
  target: Currency;
  amount: number;
  fee: number;
  rates: Rates;
  expiresAt: Date;
}

export function rateOf(quote: Quote): number {
  return quote.rates[quote.target] / quote.rates[quote.source];
}

/** What the customer gets in the target currency, after the fee. */
export function amountToReceive(quote: Quote): number {
  return toMinor(toUnits(quote.amount - quote.fee, quote.source) * rateOf(quote), quote.target);
}

export class ExchangeDesk {
  private book: RateBook;
  private quotes = new Map<string, Quote>();
  private nextId = 1;

  constructor(book: RateBook) {
    this.book = book;
  }

  quote(source: Currency, target: Currency, amount: number, now: Date): Quote {
    const id = `Q${this.nextId++}`;
    const fee = Math.max(Math.round(amount * FEE_RATE), MIN_FEE[source]);
    const expiresAt = new Date(now.getTime() + QUOTE_TTL_MS);
    const quote: Quote = { id, source, target, amount, fee, rates: this.book.table, expiresAt };
    this.quotes.set(id, quote);
    return quote;
  }

  confirm(wallet: Wallet, quoteId: string, now: Date): number {
    const quote = this.quotes.get(quoteId);
    if (!quote) {
      throw new Error(`no open quote ${quoteId}`);
    }
    this.quotes.delete(quoteId);
    if (now > quote.expiresAt) {
      throw new QuoteExpired(`${quoteId} expired at ${clock(quote.expiresAt)}`);
    }
    const { source, target, amount, fee } = quote;
    const label = `${quoteId} ${source}->${target}`;
    wallet.withdraw(amount, source, `${label} (fee ${plain(fee, source)})`, now);
    const received = amountToReceive(quote);
    wallet.receive(received, target, label, now);
    return received;
  }
}
