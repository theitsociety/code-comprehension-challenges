import unittest

from recipes import Ingredient, Recipe
from shopping import shopping_list
from units import pretty, to_base


class UnitsTest(unittest.TestCase):
    def test_to_base(self):
        self.assertEqual(to_base(2, "tbsp"), (30, "ml"))
        self.assertEqual(to_base(1.5, "kg"), (1500, "g"))

    def test_pretty(self):
        self.assertEqual(pretty(1500, "ml"), "1.5 l")
        self.assertEqual(pretty(62.5, "g"), "62.5 g")


class RecipeTest(unittest.TestCase):
    def test_scaled_doubles_quantities(self):
        recipe = Recipe("Toast", 2, [Ingredient("bread", 4, "pc"), Ingredient("butter", 1, "tbsp")])
        bigger = recipe.scaled(4)
        self.assertEqual(bigger.servings, 4)
        self.assertEqual([i.quantity for i in bigger.ingredients], [8, 2])

    def test_shopping_list_adds_up_across_units(self):
        a = Recipe("A", 1, [Ingredient("Milk", 1, "cup")])
        b = Recipe("B", 1, [Ingredient("milk", 0.5, "l")])
        self.assertEqual(shopping_list([a, b]), ["  740 ml  milk"])


if __name__ == "__main__":
    unittest.main()
