"""Replays a year of trades and prints the year-end report."""

from decimal import Decimal

from portfolio import Portfolio
from report import year_end_report
from trades import parse_trade

FIRST_HALF = """
2025-01-10,BUY,AAPL,40,150.00
2025-03-05,BUY,AAPL,20,170.00
2025-04-01,BUY,MSFT,10,400.00
2025-06-15,BUY,AAPL,30,180.00
"""
SECOND_HALF = """
2025-08-20,SELL,AAPL,30,210.00
2025-09-10,SELL,MSFT,4,450.00
2025-11-03,BUY,MSFT,5,420.00
"""
YEAR_END_PRICES = {"AAPL": Decimal("220.00"), "MSFT": Decimal("430.00")}


def replay(portfolio: Portfolio, block: str) -> None:
    for line in block.strip().splitlines():
        trade = parse_trade(line)
        portfolio.apply(trade)
        print(f"{trade.on}  {trade.side:4} {trade.shares:3} {trade.symbol:5} @ {trade.price}"
              f"   -> {portfolio.shares_held(trade.symbol)} {trade.symbol} held")


def main() -> None:
    portfolio = Portfolio()
    replay(portfolio, FIRST_HALF)

    # July: checking the tax bill before deciding whether to sell.
    estimate = portfolio.preview_sale("AAPL", 50, Decimal("200.00"))
    print(f"\ntax preview: selling 50 AAPL at $200.00 would realize ${estimate:,.2f}\n")

    replay(portfolio, SECOND_HALF)

    print()
    for line in year_end_report(portfolio, YEAR_END_PRICES):
        print(line)


if __name__ == "__main__":
    main()
