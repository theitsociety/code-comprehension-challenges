# 36 · URL shortener — Python · Easy

**Pitch:** A link shortener: long URLs get a short code or a custom alias, visits are counted, and links can expire.

## Question plan

1. **Entry point and flow.** "Walk me through `store.shorten(...)`: how does a link get its code, and where is it stored?"
   - Follow-up: "Where would the generated code `rs` come from?"
2. **Data model.** "What's in a `Link`, and what is the key of the `_links` dict? Why does the code use `_key`?"
3. **Trace.** "The `volunteer` link is visited at 17:59 and at 18:00 on Wednesday. What happens each time, step by step?"
4. **Bug.** "Look at the final report and compare it with what main created. Is everything there, and where does go/dinner lead now?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_links.py` passes, and it even has a test that an alias can't be reused. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `create(...)` → `LinkStore.shorten(target, now, alias=..., expires=...)`. With an alias: `is_valid_alias` (3–30 chars, letters/digits/dashes, not in `RESERVED`), then the "taken" check, then `code = alias`. Without one: `_next_free_code()` takes the next number from `itertools.count(1000)` and `codes.encode` turns it into base 36. The `Link` is stored in `self._links[_key(code)]`. Follow-up: the first generated code is `encode(1000)` = `rs` (27·36 + 28).
2. `Link`: `code` (as typed, for display), `target`, `created`, optional `expires`, `clicks`. `_links` is keyed by `_key(code)` = the lower-cased code, because codes are case-insensitive (module docstring): go/Dinner and go/DINNER find the same link. `resolve` and `_next_free_code` both look up with `_key`.
3. `resolve("volunteer", now)` → `_links.get(_key("volunteer"))` finds the link → `is_expired(now)` is `now >= expires`. At 17:59 it's not expired: `clicks` goes to 1 and the target is returned. At 18:00 `now >= expires` is True → `LinkNotFound` → main prints "not found or expired"; the click isn't counted. The expiry moment itself already counts as expired (expires is exclusive), which is intended.
4. **Bug:** in `LinkStore.shorten` (`links.py`) the taken check is `if alias in self._links`, the raw alias, but the dict is keyed by `_key(code)` (lower case). For `alias="Dinner"`, `"Dinner" in self._links` is False, so the check passes and `self._links["dinner"] = ...` **overwrites** the winter dinner link. In the output: "created go/Dinner -> photos..." instead of "already taken"; Friday's go/dinner leads to the photo album; the report shows only 4 links for 5 created, and the dinner link's 3 clicks are gone (the report says 3 clicks in total for 6 visits that worked). The test with "promo" twice passes only because "promo" is already lower case, so the raw alias equals the stored key. ("Promo" twice would overwrite the first link too.)
5. **Accepted fixes:** `if _key(alias) in self._links:` in `shorten`. Also fine: normalize first (`alias = alias.lower()` before the check), though that changes how the code is displayed. A dict lookup helper used for both (e.g. a `_find(code)` method) is fine too.
   - Not a fix: lower-casing in `is_valid_alias` (it only validates), or making `resolve` case-sensitive (breaks the documented rule and the shipped test).
6. The shipped tests reuse only a **lower-case** alias ("promo" twice), and the case-insensitive test only covers `resolve`. Add: create `dinner`, then `Dinner` → expect `AliasTaken`, and `resolve("dinner")` still returns the first target. Bonus: after any sequence, `len(all_links())` equals the number of successful creates.

## Hints

- Q1 → H1: "Open `links.py`, `shorten`." H2: "What does `_next_free_code` do before returning a code?"
- Q3 → H1: "Look at `Link.is_expired`." H2: "Is 18:00 `>=` 18:00?"
- Q4 → H1: "Count the 'created' lines in the output, then the rows in the report." H2: "In `shorten`, which key does the taken check look up, and which key does the store write?"

## Common mistakes

- Blaming `resolve` or `stats.click_report` (they only read what the store holds).
- Thinking the bug is the expiry boundary (18:00 counting as expired is intended and tested).
- Fixing only `is_valid_alias`, or making all codes case-sensitive, which breaks the documented rule.
- Saying "volunteer already taken" is a bug: an expired alias still belongs to its link, which is fine here.
