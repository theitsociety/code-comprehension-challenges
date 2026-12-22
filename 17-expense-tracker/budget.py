"""Monthly budgets per category, and the report that compares them with what was spent."""

from dataclasses import dataclass

from expenses import Expense, in_month


@dataclass
class CategoryLine:
    category: str
    spent_cents: int
    budget_cents: int

    @property
    def left_cents(self) -> int:
        return self.budget_cents - self.spent_cents

    @property
    def over_budget(self) -> bool:
        return self.spent_cents > self.budget_cents


def spent_by_category(expenses: list[Expense]) -> dict[str, int]:
    totals: dict[str, int] = {}
    for e in expenses:
        totals[e.category] = totals.get(e.category, 0) + e.amount_cents
    return totals


def monthly_report(
    expenses: list[Expense], budgets: dict[str, int], year: int, month: int
) -> list[CategoryLine]:
    """One line per category that has a budget or any spending that month, sorted by name."""
    spent = spent_by_category(in_month(expenses, year, month))
    categories = sorted(set(budgets) | set(spent))
    return [CategoryLine(c, spent.get(c, 0), budgets.get(c, 0)) for c in categories]


def over_budget(report: list[CategoryLine]) -> list[str]:
    return [line.category for line in report if line.over_budget]
