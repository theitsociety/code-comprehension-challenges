import unittest
from datetime import date
from decimal import Decimal

from portfolio import Portfolio
from trades import parse_trade


def d(text: str) -> Decimal:
    return Decimal(text)


class PortfolioTest(unittest.TestCase):
    def setUp(self):
        self.portfolio = Portfolio()
        self.portfolio.buy("AAPL", 10, d("100"), date(2025, 1, 1))
        self.portfolio.buy("AAPL", 10, d("120"), date(2025, 2, 1))

    def test_sale_uses_oldest_lots_first(self):
        sale = self.portfolio.sell("AAPL", 15, d("130"), date(2025, 3, 1))
        self.assertEqual(sale.cost, d("1600"))  # 10 x 100 + 5 x 120
        self.assertEqual(sale.gain, d("350"))
        self.assertEqual(self.portfolio.shares_held("AAPL"), 5)

    def test_cannot_sell_more_than_held(self):
        with self.assertRaises(ValueError):
            self.portfolio.sell("AAPL", 21, d("130"), date(2025, 3, 1))

    def test_preview_matches_a_real_sale(self):
        self.assertEqual(self.portfolio.preview_sale("AAPL", 15, d("130")), d("350"))

    def test_parse_trade(self):
        trade = parse_trade("2025-01-10, BUY, aapl, 40, 150.00")
        self.assertEqual((trade.on, trade.symbol, trade.shares, trade.price),
                         (date(2025, 1, 10), "AAPL", 40, d("150.00")))


if __name__ == "__main__":
    unittest.main()
