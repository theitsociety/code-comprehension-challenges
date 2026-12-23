"""Quote, then confirm: the rate and fee are locked for QUOTE_TTL."""

import itertools
from dataclasses import dataclass
from datetime import datetime, timedelta
from decimal import Decimal

from money import to_amount
from rates import RateBook
from wallet import Wallet

QUOTE_TTL = timedelta(seconds=60)
FEE_RATE = Decimal("0.005")
MIN_FEE = {"USD": Decimal("1.00"), "EUR": Decimal("1.00"), "GBP": Decimal("1.00"), "JPY": Decimal(150)}


class QuoteExpired(Exception):
    pass


@dataclass
class Quote:
    id: str
    source: str
    target: str
    amount: Decimal
    fee: Decimal
    rates: dict[str, Decimal]
    expires_at: datetime

    @property
    def rate(self) -> Decimal:
        return self.rates[self.target] / self.rates[self.source]

    def receive(self) -> Decimal:
        """What the customer gets in the target currency, after the fee."""
        return to_amount((self.amount - self.fee) * self.rate, self.target)


class ExchangeDesk:
    def __init__(self, book: RateBook):
        self.book = book
        self.quotes: dict[str, Quote] = {}
        self._ids = itertools.count(1)

    def quote(self, source: str, target: str, amount: str, now: datetime) -> Quote:
        amount_dec = to_amount(amount, source)
        fee = max(to_amount(amount_dec * FEE_RATE, source), MIN_FEE[source])
        quote = Quote(f"Q{next(self._ids)}", source, target, amount_dec, fee, self.book.table, now + QUOTE_TTL)
        self.quotes[quote.id] = quote
        return quote

    def confirm(self, wallet: Wallet, quote_id: str, now: datetime) -> Decimal:
        quote = self.quotes.pop(quote_id)
        if now > quote.expires_at:
            raise QuoteExpired(f"{quote_id} expired at {quote.expires_at:%H:%M:%S}")
        label = f"{quote.id} {quote.source}->{quote.target}"
        wallet.withdraw(quote.amount, quote.source, f"{label} (fee {quote.fee})", now)
        received = quote.receive()
        wallet.receive(received, quote.target, label, now)
        return received
