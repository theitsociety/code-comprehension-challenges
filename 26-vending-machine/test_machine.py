import unittest

from coins import CannotMakeChange
from machine import NotEnoughMoney, Slot, SoldOut, VendingMachine


class VendingMachineTest(unittest.TestCase):
    def setUp(self):
        self.machine = VendingMachine(
            slots={"A1": Slot("cola", 150, 2), "B1": Slot("chips", 175, 0)},
            cash_box={25: 4, 10: 2},
        )

    def test_gives_change_largest_coins_first(self):
        change = self.machine.buy("A1", [200])
        self.assertEqual(change, [25, 25])
        self.assertEqual(self.machine.slots["A1"].count, 1)
        self.assertEqual(self.machine.takings, 150)

    def test_sold_out_slot_refuses(self):
        with self.assertRaises(SoldOut):
            self.machine.buy("B1", [200])

    def test_too_little_money_refuses(self):
        with self.assertRaises(NotEnoughMoney):
            self.machine.buy("A1", [100, 25])
        self.assertEqual(self.machine.slots["A1"].count, 2)

    def test_no_change_available_puts_coins_back(self):
        machine = VendingMachine({"A1": Slot("cola", 150, 2)}, cash_box={})
        with self.assertRaises(CannotMakeChange):
            machine.buy("A1", [200])
        self.assertEqual(machine.cash_total(), 0)


if __name__ == "__main__":
    unittest.main()
