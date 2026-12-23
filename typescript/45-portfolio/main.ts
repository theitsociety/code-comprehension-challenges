/** Replays a year of trades and prints the year-end report. */

import { Portfolio } from './portfolio.ts';
import { money, yearEndReport } from './report.ts';
import { parseTrade } from './trades.ts';

const FIRST_HALF = `
2025-01-10,BUY,AAPL,40,150.00
2025-03-05,BUY,AAPL,20,170.00
2025-04-01,BUY,MSFT,10,400.00
2025-06-15,BUY,AAPL,30,180.00
`;
const SECOND_HALF = `
2025-08-20,SELL,AAPL,30,210.00
2025-09-10,SELL,MSFT,4,450.00
2025-11-03,BUY,MSFT,5,420.00
`;
const YEAR_END_PRICES = { AAPL: 220_00, MSFT: 430_00 }; // in cents

function replay(portfolio: Portfolio, block: string): void {
  for (const line of block.trim().split('\n')) {
    const trade = parseTrade(line);
    portfolio.apply(trade);
    const { on, side, shares, symbol, price } = trade;
    console.log(
      `${on}  ${side.padEnd(4)} ${String(shares).padStart(3)} ${symbol.padEnd(5)} @ ${(price / 100).toFixed(2)}` +
        `   -> ${portfolio.sharesHeld(symbol)} ${symbol} held`,
    );
  }
}

function main(): void {
  const portfolio = new Portfolio();
  replay(portfolio, FIRST_HALF);

  // July: checking the tax bill before deciding whether to sell.
  const estimate = portfolio.previewSale('AAPL', 50, 200_00);
  console.log(`\ntax preview: selling 50 AAPL at $200.00 would realize ${money(estimate)}\n`);

  replay(portfolio, SECOND_HALF);

  console.log();
  for (const line of yearEndReport(portfolio, YEAR_END_PRICES)) {
    console.log(line);
  }
}

main();
