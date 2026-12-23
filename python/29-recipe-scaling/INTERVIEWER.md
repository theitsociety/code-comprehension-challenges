# 29 · Recipe scaling — Python · Easy

**Pitch:** A meal-planning helper: scale recipes to the number of people you're cooking for and get one combined shopping list.

## Question plan

1. **Entry point and flow.** "Walk me through what `main` does, from the two recipes to the printed shopping list."
2. **Data model.** "What's in a `Recipe` and an `Ingredient`? Why does the shopping list convert everything with `to_base` before adding?"
   - Follow-up: "Butter appears as tbsp in both recipes. How do they end up on one line?"
3. **Trace.** "Take the soup: 0.5 kg of red lentils for 6, scaled to 3. Walk me through how it becomes '250 g red lentils' on the card."
4. **Bug.** "Look at the two pancake cards in the output. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_recipes.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` builds `pancakes` (serves 4) and `soup` (serves 6) → `plan` holds `pancakes.scaled(8)`, `pancakes.scaled(2)` and `soup.scaled(3)` (all three are computed when the list is built, before anything is printed) → prints `recipe.card()` for each → `shopping_list(recipes)` (shopping.py) and prints its lines.
2. `Recipe(name, servings, ingredients: list[Ingredient])`; `Ingredient(name, quantity, unit)`. Units differ (cup, tbsp, l, kg...), so `to_base` (units.py) converts each amount to g / ml / pc; then same-name, same-base-unit amounts can be added. `shopping_list` keys a dict by `(name.lower(), base_unit)`; `pretty` shows ≥ 1000 as kg / l. Butter: 3 tbsp and 2 tbsp both become ml, same key `("butter", "ml")`, added together.
3. `soup.scaled(3)`: factor = 3 / 6 = 0.5 → lentils quantity 0.5 × 0.5 = 0.25 (unit kg). `card()` → `str(Ingredient)` → `to_base(0.25, "kg")` = (250, "g") → `pretty(250, "g")` = "250 g". (The soup is scaled only once, so it comes out right.)
4. **Bug:** "Pancakes (serves 8)" and "Pancakes (serves 2)" show **the same** amounts as the original recipe for 4 (250 g flour, 480 ml milk, 2 eggs). In `recipes.py`, `Recipe.scaled` makes a new list with `list(self.ingredients)`, but that's a **shallow copy**: the `Ingredient` objects inside are the same objects, and `item.quantity *= factor` changes them in place. So `scaled(8)` doubles the original's ingredients (and the brunch recipe shares them); `scaled(2)` then halves those same objects again (factor still 2 / 4 = 0.5, because `servings` on the original wasn't changed). All three recipes end up pointing at one set of ingredients, now back to 250 g. Shopping list is wrong too: flour 500 g instead of 625 g, eggs 4 instead of 5, milk 960 ml instead of 1.2 l, butter 105 ml instead of 127.5 ml.
5. **Accepted fixes:** build new ingredients instead of changing the old ones: `ingredients = [Ingredient(item.name, item.quantity * factor, item.unit) for item in self.ingredients]` (or `dataclasses.replace(item, quantity=item.quantity * factor)`, or `copy.deepcopy(self.ingredients)` before the loop). Making `Ingredient` `frozen=True` is a nice extra: the buggy line would then raise. NOT a fix: `self.ingredients.copy()` or `self.ingredients[:]` (still shallow), or creating the recipe again in `main` for every scaling (hides the bug).
6. The test scales a recipe **once** and checks only the new recipe. It never checks that the original is unchanged, and never scales the same recipe twice. Add: scale to 8, assert the original still has 250 g; scale to 8 and to 2, assert 500 g and 125 g.

## Hints

- Q3 → H1: "What's `factor` for the soup?" H2: "Follow `card()` → `__str__` → `to_base` → `pretty` for that one ingredient."
- Q4 → H1: "Should a card for 8 and a card for 2 ever be identical?" H2: "In `scaled`, does `list(self.ingredients)` copy the `Ingredient` objects, or only the list that holds them?"

## Common mistakes

- Blaming `to_base` / `pretty` or the shopping list's adding up: they work, as the soup shows.
- Thinking the factor is wrong: 8 / 4 and 2 / 4 are right; it's applied to the same objects twice.
- Suggesting `self.ingredients.copy()`: still a shallow copy, same bug.
