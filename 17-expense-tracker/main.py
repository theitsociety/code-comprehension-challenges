"""Logs five weeks of household spending and prints the budget report for March 2026."""

from datetime import date

from budget import monthly_report, over_budget
from expenses import Expense, dollars

BUDGETS = {"dining": 150_00, "fun": 80_00, "groceries": 400_00, "transport": 100_00}

EXPENSES = [
    Expense(date(2026, 2, 28), "dining", 46_80, "pizza night"),
    Expense(date(2026, 3, 1), "transport", 60_00, "monthly bus pass"),
    Expense(date(2026, 3, 2), "groceries", 120_40, "weekly shop"),
    Expense(date(2026, 3, 7), "fun", 32_00, "cinema"),
    Expense(date(2026, 3, 9), "groceries", 96_15, "weekly shop"),
    Expense(date(2026, 3, 14), "dining", 58_20, "birthday lunch"),
    Expense(date(2026, 3, 17), "groceries", 88_30, "weekly shop"),
    Expense(date(2026, 3, 21), "fun", 24_99, "board game"),
    Expense(date(2026, 3, 24), "transport", 18_50, "taxi home"),
    Expense(date(2026, 3, 31), "groceries", 112_60, "weekly shop"),
    Expense(date(2026, 4, 1), "dining", 23_40, "coffee and cake"),
]


def main() -> None:
    print("expenses logged:")
    for e in EXPENSES:
        print(f"  {e.day}  {e.category:10} {dollars(e.amount_cents):>9}  {e.note}")

    report = monthly_report(EXPENSES, BUDGETS, 2026, 3)
    print("\nMarch 2026     spent     budget      left")
    for line in report:
        print(
            f"  {line.category:10} {dollars(line.spent_cents):>9} {dollars(line.budget_cents):>10}"
            f" {dollars(line.left_cents):>9}"
        )
    total = sum(line.spent_cents for line in report)
    print(f"  {'total':10} {dollars(total):>9}")

    over = over_budget(report)
    print(f"\nover budget: {', '.join(over) if over else 'none'}")


if __name__ == "__main__":
    main()
