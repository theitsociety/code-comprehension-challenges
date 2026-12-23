# 36 · URL shortener — TypeScript · Easy

**Pitch:** A link shortener: long URLs get a short code or a custom alias, visits are counted, and links can expire.

## Question plan

1. **Entry point and flow.** "Walk me through `store.shorten(...)`: how does a link get its code, and where is it stored?"
   - Follow-up: "Where would the generated code `rs` come from?"
2. **Data model.** "What's in a `Link`, and what is the key of the `links` Map? Why does the code use `keyOf`?"
3. **Trace.** "The `volunteer` link is visited at 17:59 and at 18:00 on Wednesday. What happens each time, step by step?"
4. **Bug.** "Look at the final report and compare it with what main created. Is everything there, and where does go/dinner lead now?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`links.test.ts` passes, and it even has a test that an alias can't be reused. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `create(...)` → `LinkStore.shorten(target, now, { alias, expires })`. With an alias: `isValidAlias` (3–30 chars, letters/digits/dashes, not in `RESERVED`), then the "taken" check, then the alias is the code. Without one: `nextFreeCode()` takes the next number from `nextNumber` (which starts at 1000) and `encode` (codes.ts) turns it into base 36 with `toString(36)`. The `Link` is stored in the `links` Map under `keyOf(code)`. Follow-up: the first generated code is `encode(1000)` = `rs` (27·36 + 28).
2. `Link`: `code` (as typed, for display), `target`, `created`, optional `expires`, `clicks`. `links` is keyed by `keyOf(code)` = the lower-cased code, because codes are case-insensitive (comment at the top of links.ts): go/Dinner and go/DINNER find the same link. `resolve` and `nextFreeCode` both look up with `keyOf`.
3. `resolve("volunteer", now)` → `this.links.get(keyOf("volunteer"))` finds the link → `isExpired(link, now)` is `now >= link.expires` (ISO strings in one format, so comparing them as text works). At 17:59 it's not expired: `clicks` goes to 1 and the target is returned. At 18:00 `now >= link.expires` is true → `LinkNotFound` → main prints "not found or expired"; the click isn't counted. The expiry moment itself already counts as expired (expires is exclusive), which is intended.
4. **Bug:** in `LinkStore.shorten` (`links.ts`) the taken check is `this.links.has(alias)`, the raw alias, but the Map is keyed by `keyOf(code)` (lower case). For `alias: "Dinner"`, `this.links.has("Dinner")` is false, so the check passes and `this.links.set("dinner", link)` **overwrites** the winter dinner link. In the output: "created go/Dinner -> photos..." instead of "already taken"; Friday's go/dinner leads to the photo album; the report shows only 4 links for 5 created, and the dinner link's 3 clicks are gone (the report says 3 clicks in total for 6 visits that worked). The test with "promo" twice passes only because "promo" is already lower case, so the raw alias equals the stored key. ("Promo" twice would overwrite the first link too.)
5. **Accepted fixes:** `if (this.links.has(keyOf(alias)))` in `shorten`. Also fine: normalize first (`alias.toLowerCase()` before the check), though that changes how the code is displayed. A lookup helper used for both (e.g. a private `find(code)` method) is fine too.
   - Not a fix: lower-casing in `isValidAlias` (it only validates), or making `resolve` case-sensitive (breaks the documented rule and the shipped test).
6. The shipped tests reuse only a **lower-case** alias ("promo" twice), and the case-insensitive test only covers `resolve`. Add: create `dinner`, then `Dinner` → expect `AliasTaken`, and `resolve("dinner")` still returns the first target. Bonus: after any sequence, `allLinks().length` equals the number of successful creates.

## Hints

- Q1 → H1: "Open `links.ts`, `shorten`." H2: "What does `nextFreeCode` do before returning a code?"
- Q3 → H1: "Look at `isExpired`." H2: "Is 18:00 `>=` 18:00?"
- Q4 → H1: "Count the 'created' lines in the output, then the rows in the report." H2: "In `shorten`, which key does the taken check look up, and which key does the store write?"

## Common mistakes

- Blaming `resolve` or `clickReport` (they only read what the store holds).
- Thinking the bug is the expiry boundary (18:00 counting as expired is intended and tested).
- Fixing only `isValidAlias`, or making all codes case-sensitive, which breaks the documented rule.
- Saying "volunteer already taken" is a bug: an expired alias still belongs to its link, which is fine here.
