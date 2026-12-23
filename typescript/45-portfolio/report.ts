/** The year-end report: realized gains from sales, unrealized gains on open lots. */

import { costOf } from './lots.ts';
import type { Portfolio } from './portfolio.ts';

/** 230000 -> '$2,300.00'. */
export function money(cents: number): string {
  const amount = (Math.abs(cents) / 100).toLocaleString('en-US', { minimumFractionDigits: 2 });
  return `${cents < 0 ? '-' : ''}$${amount}`;
}

export function yearEndReport(portfolio: Portfolio, prices: Readonly<Record<string, number>>): string[] {
  const lines = ['realized (sales):'];
  let realized = 0;
  for (const sale of portfolio.sales) {
    realized += sale.gain;
    lines.push(
      `  ${sale.on}  ${sale.symbol.padEnd(5)} ${String(sale.shares).padStart(4)} sh` +
        `  proceeds ${money(sale.proceeds).padStart(11)}  cost ${money(sale.cost).padStart(11)}` +
        `  gain ${money(sale.gain).padStart(10)}`,
    );
  }
  lines.push(`  total realized gain: ${money(realized)}`);

  lines.push('unrealized (still held, at year-end prices):');
  let unrealized = 0;
  for (const symbol of [...portfolio.lots.keys()].sort()) {
    const lots = portfolio.lots.get(symbol) ?? [];
    const shares = portfolio.sharesHeld(symbol);
    const basis = costOf(lots.map((lot) => ({ lot, shares: lot.shares })));
    const value = prices[symbol] * shares;
    unrealized += value - basis;
    lines.push(
      `  ${symbol.padEnd(5)} ${String(shares).padStart(4)} sh` +
        `  value ${money(value).padStart(11)}  basis ${money(basis).padStart(11)}` +
        `  gain ${money(value - basis).padStart(10)}`,
    );
  }
  lines.push(`  total unrealized gain: ${money(unrealized)}`);
  return lines;
}
