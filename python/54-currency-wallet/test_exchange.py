import unittest
from datetime import datetime
from decimal import Decimal

from exchange import ExchangeDesk, QuoteExpired
from rates import RateBook
from wallet import InsufficientFunds, Wallet

T0 = datetime(2026, 11, 3, 10, 0)


class ExchangeTest(unittest.TestCase):
    def setUp(self):
        self.book = RateBook({"EUR": "0.9200", "JPY": "151.20"}, T0)
        self.desk = ExchangeDesk(self.book)
        self.wallet = Wallet("Test")
        self.wallet.deposit("1000", "USD", T0)

    def test_quote_and_confirm(self):
        quote = self.desk.quote("USD", "EUR", "500", T0)
        self.assertEqual(quote.fee, Decimal("2.50"))
        self.assertEqual(self.desk.confirm(self.wallet, quote.id, T0), Decimal("457.70"))
        self.assertEqual(self.wallet.balance("USD"), Decimal("500.00"))
        self.assertEqual(self.wallet.balance("EUR"), Decimal("457.70"))

    def test_minimum_fee(self):
        self.assertEqual(self.desk.quote("USD", "JPY", "20", T0).fee, Decimal("1.00"))

    def test_expired_quote_is_rejected(self):
        quote = self.desk.quote("USD", "EUR", "100", T0)
        with self.assertRaises(QuoteExpired):
            self.desk.confirm(self.wallet, quote.id, datetime(2026, 11, 3, 10, 1, 1))
        self.assertEqual(self.wallet.balance("USD"), Decimal("1000.00"))

    def test_cannot_spend_more_than_the_balance(self):
        quote = self.desk.quote("USD", "EUR", "1500", T0)
        with self.assertRaises(InsufficientFunds):
            self.desk.confirm(self.wallet, quote.id, T0)
        self.assertEqual(self.wallet.balance("EUR"), Decimal("0.00"))


if __name__ == "__main__":
    unittest.main()
