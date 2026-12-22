"""Payroll for the week of March 1, 2027 (Monday) at the corner café."""

from payroll import run_payroll
from staff import Employee, shift


def main() -> None:
    employees = [
        Employee("e1", "Ana (manager)", 2200),
        Employee("e2", "Ben (barista)", 1800),
        Employee("e3", "Cara (weekend)", 1700),
    ]
    shifts = [
        shift("e1", "2027-03-01", "07:00", "16:00"),
        shift("e2", "2027-03-01", "11:00", "19:00"),
        shift("e1", "2027-03-02", "07:00", "16:00"),
        shift("e1", "2027-03-03", "07:00", "16:00"),
        shift("e2", "2027-03-03", "11:00", "19:00"),
        shift("e1", "2027-03-04", "07:00", "16:00"),
        shift("e1", "2027-03-05", "07:00", "16:00"),
        shift("e2", "2027-03-06", "08:00", "16:00"),
        shift("e3", "2027-03-06", "09:00", "15:00"),
        shift("e3", "2027-03-07", "09:00", "15:00"),
    ]
    for slip in run_payroll(employees, shifts):
        print(slip.render(), end="\n\n")


if __name__ == "__main__":
    main()
