import unittest

from payroll import run_payroll
from rates import rate_multiplier
from staff import Employee, shift

ANA = Employee("e1", "Ana", 2000)


class RatesTest(unittest.TestCase):
    def test_rates_do_not_stack(self):
        self.assertEqual(rate_multiplier(on_weekend=True, overtime=True), 1.5)
        self.assertEqual(rate_multiplier(on_weekend=True, overtime=False), 1.25)


class PayrollTest(unittest.TestCase):
    def test_regular_week(self):
        shifts = [shift("e1", f"2027-03-0{d}", "09:00", "17:00") for d in range(1, 6)]
        (slip,) = run_payroll([ANA], shifts)
        self.assertEqual(slip.hours, {1.0: 40.0})
        self.assertEqual(slip.gross, 80_000)

    def test_hours_over_forty_are_overtime(self):
        shifts = [shift("e1", f"2027-03-0{d}", "08:00", "18:00") for d in range(1, 6)]
        (slip,) = run_payroll([ANA], shifts)
        self.assertEqual(slip.hours, {1.0: 40.0, 1.5: 10.0})

    def test_new_week_starts_from_zero(self):
        shifts = [shift("e1", f"2027-03-0{d}", "08:00", "18:00") for d in range(1, 8)]
        shifts.append(shift("e1", "2027-03-08", "09:00", "17:00"))
        (slip,) = run_payroll([ANA], shifts)
        self.assertEqual(slip.hours, {1.0: 48.0, 1.5: 30.0})


if __name__ == "__main__":
    unittest.main()
