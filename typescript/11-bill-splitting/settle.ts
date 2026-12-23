/** Turns everyone's share into payments to the person who paid the bill. */

import type { Bill } from './bill.ts';
import { personTotals } from './split.ts';

export interface Transfer {
  sender: string;
  receiver: string;
  amount: number;
}

export function settleUp(bill: Bill): Transfer[] {
  return [...personTotals(bill)]
    .filter(([person, amount]) => person !== bill.paidBy && amount > 0)
    .map(([person, amount]) => ({ sender: person, receiver: bill.paidBy, amount }));
}

export function money(amount: number): string {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
