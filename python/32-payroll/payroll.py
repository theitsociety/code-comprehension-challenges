"""Turns a week's shifts into pay slips."""

from payslips import PaySlip
from rates import OVERTIME_AFTER, rate_multiplier
from staff import Employee, Shift


def run_payroll(employees: list[Employee], shifts: list[Shift]) -> list[PaySlip]:
    """One pay slip per employee. Shifts are paid in the order they were worked, so the
    hours that push someone past 40 in a week are the ones paid as overtime."""
    slips = {e.id: PaySlip(e) for e in employees}
    hours_this_week: dict[tuple[int, int], float] = {}
    for shift in sorted(shifts, key=lambda s: s.start):
        key = shift.week
        worked = hours_this_week.get(key, 0.0)
        regular = max(0.0, min(shift.hours, OVERTIME_AFTER - worked))
        overtime = shift.hours - regular
        hours_this_week[key] = worked + shift.hours

        slip = slips[shift.employee_id]
        slip.add(rate_multiplier(shift.on_weekend, overtime=False), regular)
        slip.add(rate_multiplier(shift.on_weekend, overtime=True), overtime)
    return list(slips.values())
