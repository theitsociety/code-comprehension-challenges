# 29 · Recipe scaling — TypeScript · Easy

**Pitch:** A meal-planning helper: scale recipes to the number of people you're cooking for and get one combined shopping list.

## Question plan

1. **Entry point and flow.** "Walk me through what `main` does, from the two recipes to the printed shopping list."
2. **Data model.** "What's in a `Recipe` and an `Ingredient`? Why does the shopping list convert everything with `toBase` before adding?"
   - Follow-up: "Butter appears as tbsp in both recipes. How do they end up on one line?"
3. **Trace.** "Take the soup: 0.5 kg of red lentils for 6, scaled to 3. Walk me through how it becomes '250 g red lentils' on the card."
4. **Bug.** "Look at the two pancake cards in the output. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`recipes.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` builds `pancakes` (serves 4) and `soup` (serves 6) → `plan` holds `pancakes.scaled(8)`, `pancakes.scaled(2)` and `soup.scaled(3)` (all three are computed when the array is built, before anything is printed) → prints `recipe.card()` for each → `shoppingList(recipes)` (shopping.ts) and prints its lines.
2. `Recipe` is a class with `name`, `servings` and `ingredients: Ingredient[]`; `Ingredient` is an interface with `name`, `quantity`, `unit`. Units differ (cup, tbsp, l, kg...), so `toBase` (units.ts) converts each amount to g / ml / pc; then same-name, same-base-unit amounts can be added. `shoppingList` keeps a `Map` whose key is the lower-case name plus the base unit, as one string; `pretty` shows ≥ 1000 as kg / l. Butter: 3 tbsp and 2 tbsp both become ml, same key `"butter ml"`, added together.
3. `soup.scaled(3)`: factor = 3 / 6 = 0.5 → lentils quantity 0.5 × 0.5 = 0.25 (unit kg). `card()` → `ingredientLine(item)` → `toBase(0.25, "kg")` = `[250, "g"]` → `pretty(250, "g")` = "250 g". (The soup is scaled only once, so it comes out right.)
4. **Bug:** "Pancakes (serves 8)" and "Pancakes (serves 2)" show **the same** amounts as the original recipe for 4 (250 g flour, 480 ml milk, 2 eggs). In `recipes.ts`, `Recipe.scaled` makes a new array with `[...this.ingredients]`, but that's a **shallow copy**: the `Ingredient` objects inside are the same objects, and `item.quantity *= factor` changes them in place. So `scaled(8)` doubles the original's ingredients (and the brunch recipe shares them); `scaled(2)` then halves those same objects again (factor still 2 / 4 = 0.5, because `servings` on the original wasn't changed). All three recipes end up pointing at one set of ingredients, now back to 250 g. Shopping list is wrong too: flour 500 g instead of 625 g, eggs 4 instead of 5, milk 960 ml instead of 1.2 l, butter 105 ml instead of 127.5 ml.
5. **Accepted fixes:** build new ingredients instead of changing the old ones: `const ingredients = this.ingredients.map((item) => ({ ...item, quantity: item.quantity * factor }));` (or `structuredClone(this.ingredients)` before the loop). Making the fields of `Ingredient` `readonly` is a nice extra: the buggy line would then be a compile error. NOT a fix: `this.ingredients.slice()` or `Array.from(this.ingredients)` (still shallow), making only the array `readonly` (its objects can still be changed), or creating the recipe again in `main` for every scaling (hides the bug).
6. The test scales a recipe **once** and checks only the new recipe. It never checks that the original is unchanged, and never scales the same recipe twice. Add: scale to 8, assert the original still has 250 g; scale to 8 and to 2, assert 500 g and 125 g.

## Hints

- Q3 → H1: "What's `factor` for the soup?" H2: "Follow `card()` → `ingredientLine` → `toBase` → `pretty` for that one ingredient."
- Q4 → H1: "Should a card for 8 and a card for 2 ever be identical?" H2: "In `scaled`, does `[...this.ingredients]` copy the `Ingredient` objects, or only the array that holds them?"

## Common mistakes

- Blaming `toBase` / `pretty` or the shopping list's adding up: they work, as the soup shows.
- Thinking the factor is wrong: 8 / 4 and 2 / 4 are right; it's applied to the same objects twice.
- Suggesting `this.ingredients.slice()`: still a shallow copy, same bug.
