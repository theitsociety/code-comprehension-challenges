"""Subscriptions: billing in advance at the start of each month, prorated plan changes in between."""

from dataclasses import dataclass, field
from datetime import date

from invoices import Invoice, InvoiceLine
from periods import BillingPeriod, prorate
from plans import PLANS, Plan


@dataclass
class Subscription:
    customer: str
    plan: Plan
    pending: list[InvoiceLine] = field(default_factory=list)  # goes on the next invoice


class BillingService:
    def __init__(self) -> None:
        self.subscriptions: dict[str, Subscription] = {}
        self.invoices: list[Invoice] = []

    def subscribe(self, customer: str, plan_code: str) -> None:
        self.subscriptions[customer] = Subscription(customer, PLANS[plan_code])

    def change_plan(self, customer: str, plan_code: str, on: date) -> None:
        """Switches plans from `on`. The difference is settled on the next invoice."""
        sub = self.subscriptions[customer]
        new_plan = PLANS[plan_code]
        if new_plan == sub.plan:
            return
        period = BillingPeriod.month_of(on)
        span = f"{on:%b %d}-{period.end:%b %d}, {period.days_left(on)}/{period.days} days"
        sub.pending.append(InvoiceLine(f"Unused {sub.plan.name} ({span})", -prorate(sub.plan.monthly_price, period, on)))
        sub.pending.append(InvoiceLine(f"{new_plan.name} ({span})", prorate(new_plan.monthly_price, period, on)))
        sub.plan = new_plan

    def run_billing(self, day: date) -> list[Invoice]:
        """Bills every subscription for the month starting on `day`."""
        period = BillingPeriod.month_of(day)
        issued = []
        for sub in self.subscriptions.values():
            lines = sub.pending + [InvoiceLine(f"{sub.plan.name}, {period.start:%B %Y}", sub.plan.monthly_price)]
            sub.pending = []
            invoice = Invoice(f"INV-{len(self.invoices) + 1:04}", sub.customer, day, lines)
            self.invoices.append(invoice)
            issued.append(invoice)
        return issued
