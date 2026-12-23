"""Planning a weekend: brunch for 8 on Saturday, a quiet breakfast for 2 on Sunday, soup on Sunday night."""

from recipes import Ingredient, Recipe
from shopping import shopping_list


def main() -> None:
    pancakes = Recipe("Pancakes", 4, [
        Ingredient("flour", 250, "g"),
        Ingredient("milk", 2, "cup"),
        Ingredient("eggs", 2, "pc"),
        Ingredient("butter", 3, "tbsp"),
        Ingredient("sugar", 1, "tbsp"),
    ])
    soup = Recipe("Lentil soup", 6, [
        Ingredient("red lentils", 0.5, "kg"),
        Ingredient("onion", 2, "pc"),
        Ingredient("butter", 2, "tbsp"),
        Ingredient("stock", 1.5, "l"),
    ])

    plan = [
        ("Saturday brunch", pancakes.scaled(8)),
        ("Sunday breakfast", pancakes.scaled(2)),
        ("Sunday dinner", soup.scaled(3)),
    ]
    for day, recipe in plan:
        print(f"== {day}: {recipe.card()}\n")

    print("== shopping list")
    for line in shopping_list([recipe for _, recipe in plan]):
        print(" ", line)


if __name__ == "__main__":
    main()
