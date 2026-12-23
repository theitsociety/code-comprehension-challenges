"""The fee for one checked bag."""

from fares import EXTRA_BAG_FEES, HARD_LIMIT_KG, OVERWEIGHT_FEE, Allowance


class BagRejected(Exception):
    pass


def bag_fee(allowance: Allowance, bag_number: int, weight_kg: float) -> tuple[int, list[str]]:
    """`bag_number` counts this passenger's checked bags, starting at 1."""
    if weight_kg > HARD_LIMIT_KG:
        raise BagRejected(f"{weight_kg} kg is over the {HARD_LIMIT_KG} kg limit")
    fee, reasons = 0, []
    extra = bag_number - allowance.free_bags
    if extra > 0:
        fee += EXTRA_BAG_FEES[min(extra, len(EXTRA_BAG_FEES)) - 1]
        reasons.append("extra bag")
    if weight_kg > allowance.max_kg:
        fee += OVERWEIGHT_FEE
        reasons.append("overweight")
    return fee, reasons
