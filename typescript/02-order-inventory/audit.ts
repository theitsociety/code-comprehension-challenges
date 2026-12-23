/** An append-only log of what happened to orders, for customer support. */

const TODAY = '2026-01-01'; // the day that main.ts plays through
const log: string[] = [];

export function record(orderId: string, event: string): void {
  log.push(`${TODAY} ${orderId}: ${event}`);
}

export function entries(): string[] {
  return [...log];
}
