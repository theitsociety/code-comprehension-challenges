"""The year-end report: realized gains from sales, unrealized gains on open lots."""

from decimal import Decimal

from lots import cost_of
from portfolio import Portfolio


def money(amount: Decimal) -> str:
    sign = "-" if amount < 0 else ""
    return f"{sign}${abs(amount):,.2f}"


def year_end_report(portfolio: Portfolio, prices: dict[str, Decimal]) -> list[str]:
    lines = ["realized (sales):"]
    for sale in portfolio.sales:
        lines.append(f"  {sale.on}  {sale.symbol:5} {sale.shares:4} sh  proceeds {money(sale.proceeds):>11}"
                     f"  cost {money(sale.cost):>11}  gain {money(sale.gain):>10}")
    realized = sum((sale.gain for sale in portfolio.sales), Decimal("0"))
    lines.append(f"  total realized gain: {money(realized)}")

    lines.append("unrealized (still held, at year-end prices):")
    unrealized = Decimal("0")
    for symbol, lots in sorted(portfolio.lots.items()):
        shares = portfolio.shares_held(symbol)
        basis = cost_of([(lot, lot.shares) for lot in lots])
        value = prices[symbol] * shares
        unrealized += value - basis
        lines.append(f"  {symbol:5} {shares:4} sh  value {money(value):>11}  basis {money(basis):>11}"
                     f"  gain {money(value - basis):>10}")
    lines.append(f"  total unrealized gain: {money(unrealized)}")
    return lines
