"""The receipt the rider gets after a ride."""

from dataclasses import dataclass

from fares import Fare


def money(cents: int) -> str:
    sign = "-" if cents < 0 else ""
    return f"{sign}${abs(cents) / 100:.2f}"


@dataclass
class Receipt:
    ride_id: str
    rider: str
    fare: Fare
    discount: int
    charged: int

    def render(self) -> str:
        out = [f"Receipt {self.ride_id} ({self.rider})"]
        for label, cents in self.fare.lines:
            out.append(f"  {label:24} {money(cents):>8}")
        out.append(f"  {'Subtotal':24} {money(self.fare.subtotal):>8}")
        if self.discount:
            out.append(f"  {'Promo ' + str(self.fare.promo_code):24} {money(-self.discount):>8}")
        out.append(f"  {'Charged':24} {money(self.charged):>8}")
        return "\n".join(out)
