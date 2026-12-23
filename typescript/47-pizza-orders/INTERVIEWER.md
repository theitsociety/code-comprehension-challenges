# 47 · Pizza orders — TypeScript · Easy

**Pitch:** A pizza shop's till: sizes, toppings that cost more on bigger pizzas, two deals that don't stack, and the receipt total.

## Question plan

1. **Entry point and flow.** "Walk me through how Sam's receipt gets printed: which functions run, in which files?"
2. **Data model.** "What does a `Pizza` hold, and how does it work out its own price? Where do the prices come from?"
3. **Trace.** "Sam's receipt has a family deal of -$8.00. Where does that number come from, step by step?"
   - Follow-up: "Would Sam's order qualify for the party deal too?"
4. **Bug.** "Now look at Kim's receipt: four pizzas for a party. Does it look right, given the deals in the README?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`pricing.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` builds an `Order`, adds `Pizza`s with `addPizza` (toppings either through `Pizza.add` or as an array in the constructor, which also goes through `add`), sets `drinks`, then `printReceipt` → `receipt(order)` (pricing.ts): one line per pizza (`describe()`, `price()`), a drinks line (`DRINK_PRICE` × count), then `bestDeal(order)` and, if there is a deal, a negative line with its name. The total is the sum of all lines; `dollars` formats cents.
2. `Pizza` has a `size` and its own `toppings` array; `add` checks the topping against the `TOPPINGS` set in `menu.ts`. `price()` = `BASE_PRICE[size]` + `TOPPING_PRICE[size]` × number of toppings, in cents, from `menu.ts` (large: 1500 + 200 per topping). `Order` holds the customer, an array of pizzas and a drinks count. Deals are functions in `pricing.ts` listed in `DEALS` as `[name, function]` pairs; each returns the saving in cents, or 0 if it doesn't apply.
3. `bestDeal` → `familyDeal`: two large pizzas (meets `FAMILY_MIN_LARGE`), prices 1500 + 2×200 = 1900 and 1500 + 3×200 = 2100 → 4000 × 0.20 = 800 cents. Total 1900 + 2100 + 500 − 800 = 3700 = $37.00, correct. Sam has only 2 pizzas, so `partyDeal` returns 0 (needs `PARTY_MIN_PIZZAS` = 4); drinks don't count.
4. **Bug:** in `bestDeal` (pricing.ts), the `return savings.sort(...)[0]` is inside the `for` loop's braces, so the function returns after looking at the **first** deal only (the family deal). The party deal is never checked. Kim has 4 pizzas but only one large, so the family deal gives 0, `savings` is empty, and the function returns `undefined` (`[][0]`) straight away: no deal line, total $55.00. She should get the party deal: 15% of 5500 = 825 → −$8.25, total $46.75. It also means an order where both deals apply never gets the bigger one when that's the party deal. (The compiler doesn't complain, because the return type is `Saving | undefined`.)
5. **Accepted fixes:** move the `return savings.sort((a, b) => b.cents - a.cents)[0];` below the loop's closing brace, so it runs after the loop. Rewriting it without the loop (`DEALS.map(...)`, drop the zeros, take the biggest) or keeping a `best` variable and returning it after the loop is fine too. Not a fix: swapping the order of `DEALS` (then the family deal is never checked), or adding the party deal straight into `receipt` (deals would stack).
6. The tests check prices, an order with no deal, and the family deal, which is first in `DEALS`, so returning after the first deal gives the right answer in every test. No test has 4+ pizzas. Add: an order of 4 pizzas with fewer than 2 large → party deal saving; and orders where both deals apply, checking that the bigger saving wins either way.

## Hints

- Q3 → H1: "Open `familyDeal` in `pricing.ts`." H2: "Work out each large pizza's price from `menu.ts` first."
- Q4 → H1: "Which deal should Kim get? Check `PARTY_MIN_PIZZAS`." H2: "In `bestDeal`, how many times does the loop actually run? Look at where the `return` is."

## Common mistakes

- Blaming `partyDeal`: called directly, it returns 825 for Kim's order.
- Blaming `receipt` for not adding the line: it only adds what `bestDeal` returns.
- "Fixing" it by moving the party deal first in `DEALS`: Kim's order then works, but the family deal is never checked.
