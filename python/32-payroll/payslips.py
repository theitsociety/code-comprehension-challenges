"""Pay slips: hours grouped by kind of pay, and the gross amount."""

from dataclasses import dataclass, field

from staff import Employee

KINDS = {1.0: "Regular", 1.25: "Weekend", 1.5: "Overtime"}


@dataclass
class PaySlip:
    employee: Employee
    hours: dict[float, float] = field(default_factory=dict)  # multiplier -> hours

    def add(self, multiplier: float, hours: float) -> None:
        if hours > 0:
            self.hours[multiplier] = self.hours.get(multiplier, 0.0) + hours

    def amount(self, multiplier: float) -> int:
        return round(self.hours[multiplier] * self.employee.hourly_rate * multiplier)

    @property
    def gross(self) -> int:
        return sum(self.amount(m) for m in self.hours)

    def render(self) -> str:
        rate = self.employee.hourly_rate
        out = [f"Pay slip: {self.employee.name}"]
        for multiplier in sorted(self.hours):
            out.append(
                f"  {KINDS[multiplier]:9} {self.hours[multiplier]:5.1f} h x ${rate * multiplier / 100:6.2f}"
                f" = ${self.amount(multiplier) / 100:8.2f}"
            )
        total_hours = sum(self.hours.values())
        out.append(f"  {'Total':9} {total_hours:5.1f} h            ${self.gross / 100:8.2f}")
        return "\n".join(out)
