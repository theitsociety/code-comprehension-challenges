"""March and April 2027 for three customers."""

from datetime import date

from billing import BillingService


def main() -> None:
    billing = BillingService()
    billing.subscribe("Acme Bakery", "basic")
    billing.subscribe("Bolt Logistics", "team")
    billing.subscribe("Cleo Studio", "pro")

    for invoice in billing.run_billing(date(2027, 3, 1)):
        print(invoice.render(), end="\n\n")

    billing.change_plan("Acme Bakery", "pro", on=date(2027, 3, 16))     # upgrade mid-month
    billing.change_plan("Bolt Logistics", "pro", on=date(2027, 3, 31))  # downgrade on the last day
    billing.change_plan("Cleo Studio", "pro", on=date(2027, 3, 20))     # same plan: nothing to do

    for invoice in billing.run_billing(date(2027, 4, 1)):
        print(invoice.render(), end="\n\n")


if __name__ == "__main__":
    main()
