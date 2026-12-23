/** Trades as they come from the broker's CSV export. */

export interface Trade {
  readonly on: string; // ISO date, e.g. "2025-01-10"
  readonly side: 'BUY' | 'SELL';
  readonly symbol: string;
  readonly shares: number;
  readonly price: number; // per share, in cents (like all money amounts)
}

/** '2025-01-10,BUY,AAPL,40,150.00' -> Trade. */
export function parseTrade(line: string): Trade {
  const [on, side, symbol, shares, price] = line.split(',').map((part) => part.trim());
  if (side !== 'BUY' && side !== 'SELL') {
    throw new Error(`unknown side '${side}' in '${line}'`);
  }
  if (!(Number(shares) > 0)) {
    throw new Error(`shares must be positive in '${line}'`);
  }
  return { on, side, symbol: symbol.toUpperCase(), shares: Number(shares), price: Math.round(Number(price) * 100) };
}
