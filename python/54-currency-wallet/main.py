"""One morning in Lena's wallet."""

from datetime import datetime

from exchange import ExchangeDesk, QuoteExpired
from money import fmt
from rates import RateBook
from wallet import Wallet


def at(hour: int, minute: int, second: int = 0) -> datetime:
    return datetime(2026, 11, 3, hour, minute, second)


def main() -> None:
    book = RateBook({"EUR": "0.9200", "GBP": "0.7900", "JPY": "151.20"}, at(9, 0))
    desk = ExchangeDesk(book)
    lena = Wallet("Lena")
    lena.deposit("1000", "USD", at(10, 0))

    q1 = desk.quote("USD", "EUR", "500", at(10, 5))
    print(f"{q1.id}: {fmt(q1.amount, 'USD')} -> {fmt(q1.receive(), 'EUR')} "
          f"(rate {q1.rate:.4f}, fee {fmt(q1.fee, 'USD')}, valid until {q1.expires_at:%H:%M:%S})")

    book.publish({"EUR": "0.9150", "JPY": "150.80"}, at(10, 5, 20))
    print(f"rates updated at {book.updated_at:%H:%M:%S}")

    got = desk.confirm(lena, q1.id, at(10, 5, 40))
    print(f"{q1.id} confirmed at 10:05:40: received {fmt(got, 'EUR')}")

    q2 = desk.quote("EUR", "JPY", "200", at(10, 20))
    print(f"{q2.id}: {fmt(q2.amount, 'EUR')} -> {fmt(q2.receive(), 'JPY')} (rate {q2.rate:.4f}, fee {fmt(q2.fee, 'EUR')})")
    desk.confirm(lena, q2.id, at(10, 20, 15))

    q3 = desk.quote("USD", "GBP", "100", at(10, 30))
    try:
        desk.confirm(lena, q3.id, at(10, 31, 30))
    except QuoteExpired as e:
        print(f"{q3.id} not confirmed: {e}")

    for currency in ["USD", "EUR", "JPY"]:
        print(f"\n{currency} statement")
        for row in lena.statement.render(currency):
            print("  " + row)


if __name__ == "__main__":
    main()
