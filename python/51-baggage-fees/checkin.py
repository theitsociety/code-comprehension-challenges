"""The check-in desk: weighs bags, charges fees, prints tags."""

from dataclasses import dataclass

from booking import Passenger
from fares import ALLOWANCES
from fees import bag_fee


@dataclass
class BagTag:
    passenger: Passenger
    bag_number: int
    weight_kg: float
    fee: int
    reasons: list[str]


class CheckInDesk:
    def __init__(self) -> None:
        self._bags_checked: dict[str, int] = {}
        self.tags: list[BagTag] = []

    def check_bag(self, passenger: Passenger, weight_kg: float) -> BagTag:
        allowance = ALLOWANCES[passenger.fare_class]
        number = self._bags_checked.get(passenger.booking_ref, 0) + 1
        fee, reasons = bag_fee(allowance, number, weight_kg)  # raises BagRejected before anything is counted
        self._bags_checked[passenger.booking_ref] = number
        tag = BagTag(passenger, number, weight_kg, fee, reasons)
        self.tags.append(tag)
        return tag

    def total_fees(self) -> int:
        return sum(tag.fee for tag in self.tags)
