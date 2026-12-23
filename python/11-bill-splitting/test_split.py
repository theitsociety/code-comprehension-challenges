import unittest

from bill import Bill, Dish
from settle import settle_up
from split import food_shares, person_totals


class SplitTest(unittest.TestCase):
    def test_shared_dish_is_split_evenly(self):
        bill = Bill([Dish("Pizza", 20.00, ["Ana", "Ben"]), Dish("Salad", 8.00, ["Ana"])], 0, 0, "Ana")
        self.assertEqual(food_shares(bill), {"Ana": 18.00, "Ben": 10.00})

    def test_tax_and_tip_are_added_to_each_share(self):
        bill = Bill([Dish("Steak", 60.00, ["Ana"]), Dish("Pasta", 40.00, ["Ben"])], 0.0875, 0.18, "Ana")
        self.assertEqual(bill.total(), 126.75)
        self.assertEqual(person_totals(bill), {"Ana": 76.05, "Ben": 50.70})

    def test_payer_does_not_pay_themselves(self):
        bill = Bill([Dish("Pizza", 20.00, ["Ana", "Ben", "Cem", "Dan"])], 0, 0, "Ana")
        transfers = settle_up(bill)
        self.assertEqual([(t.sender, t.receiver, t.amount) for t in transfers],
                         [("Ben", "Ana", 5.00), ("Cem", "Ana", 5.00), ("Dan", "Ana", 5.00)])


if __name__ == "__main__":
    unittest.main()
