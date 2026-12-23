/** Subscriptions: billing in advance at the start of each month, prorated plan changes in between. */

import type { Invoice, InvoiceLine } from './invoices.ts';
import { BillingPeriod, prorate } from './periods.ts';
import { PLANS, type Plan, type PlanCode } from './plans.ts';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

interface Subscription {
  customer: string;
  plan: Plan;
  pending: InvoiceLine[]; // goes on the next invoice
}

export class BillingService {
  readonly subscriptions = new Map<string, Subscription>();
  readonly invoices: Invoice[] = [];

  subscribe(customer: string, planCode: PlanCode): void {
    this.subscriptions.set(customer, { customer, plan: PLANS[planCode], pending: [] });
  }

  /** Switches plans from the day `on`. The difference is settled on the next invoice. */
  changePlan(customer: string, planCode: PlanCode, on: string): void {
    const sub = this.subscriptions.get(customer);
    if (!sub) {
      throw new Error(`no subscription for ${customer}`);
    }
    const newPlan = PLANS[planCode];
    if (newPlan === sub.plan) {
      return;
    }
    const period = BillingPeriod.monthOf(on);
    const span = `${monthAndDay(on)}-${monthAndDay(period.end)}, ${period.daysLeft(on)}/${period.days} days`;
    sub.pending.push(
      { description: `Unused ${sub.plan.name} (${span})`, amount: -prorate(sub.plan.monthlyPrice, period, on) },
      { description: `${newPlan.name} (${span})`, amount: prorate(newPlan.monthlyPrice, period, on) },
    );
    sub.plan = newPlan;
  }

  /** Bills every subscription for the month starting on `day`. */
  runBilling(day: string): Invoice[] {
    const period = BillingPeriod.monthOf(day);
    const issued: Invoice[] = [];
    for (const sub of this.subscriptions.values()) {
      const description = `${sub.plan.name}, ${monthName(period.start)} ${period.start.slice(0, 4)}`;
      const lines = [...sub.pending, { description, amount: sub.plan.monthlyPrice }];
      sub.pending = [];
      const number = `INV-${String(this.invoices.length + 1).padStart(4, '0')}`;
      const invoice = { number, customer: sub.customer, issued: day, lines };
      this.invoices.push(invoice);
      issued.push(invoice);
    }
    return issued;
  }
}

function monthName(day: string): string {
  return MONTHS[Number(day.slice(5, 7)) - 1];
}

/** '2027-03-16' -> 'Mar 16' */
function monthAndDay(day: string): string {
  return `${monthName(day).slice(0, 3)} ${day.slice(8)}`;
}
