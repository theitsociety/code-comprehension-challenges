# 46 · Newsletter subscriptions — Python · Easy

**Pitch:** A weekly newsletter: people sign up for sections, confirm their address, unsubscribe, and the app builds this week's send list.

## Question plan

1. **Entry point and flow.** "Walk me through how `main` ends up with the send list for issue #12. Which functions decide who is on it?"
2. **Data model.** "What does a `Subscriber` hold, and how does `SubscriberList` find one? What is the dictionary keyed by?"
   - Follow-up: "What happens when someone signs up twice with the same address?"
3. **Trace.** "Omar unsubscribes and then signs up again the next day. Does he get issue #12? Walk me through it."
4. **Bug.** "Look at the send list for issue #12. Is everyone on it supposed to be there?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_subscribers.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` builds a `SubscriberList`, calls `subscribe` for six people, `confirm` for five addresses, `unsubscribe` twice, `subscribe` again for Omar, then `recipients(issue, people)` in `issues.py`. `recipients` keeps subscribers where `is_active(s)` (confirmed and not unsubscribed) and `s.sections & issue.sections` is non-empty, sorted by email. `awaiting_confirmation` lists unconfirmed, not-unsubscribed sign-ups no older than `CONFIRM_WITHIN` (7 days): only Raj.
2. `Subscriber` is a dataclass: `email`, `name`, `sections` (a set), `signed_up`, and two flags, `confirmed` and `unsubscribed`. `SubscriberList._by_email` is a dict keyed by the **normalized** address, `email.strip().lower()`; the stored `Subscriber.email` is that lower-case key too (that's why the output shows `mia.chen@example.com`). Signing up again with the same address (any case) finds the existing entry, clears `unsubscribed`, adds the new sections, and keeps `confirmed` as it was.
3. `unsubscribe("omar@example.org")` finds him (the address is already lower case) and sets `unsubscribed = True`. The second `subscribe` finds the existing entry under the same key, sets `unsubscribed = False` and unions `{"jobs"}` into his sections. He was confirmed earlier and that flag is kept, so `is_active` is true and he follows `jobs`: he is correctly on the list (4th line).
4. **Bug:** `SubscriberList.unsubscribe` in `subscribers.py` looks up `email.strip()` without `.lower()`, unlike `subscribe` and `confirm`. The dict key is `mia.chen@example.com`, the link sends `Mia.Chen@Example.com`, so the lookup misses, `unsubscribe` returns `False` (which `main` ignores) and nothing changes. Effect: Mia, who clicked unsubscribe, is still on the issue #12 send list; the list shows 4 people where it should be 3 (Ana, Lee, Omar).
5. **Accepted fixes:** in `unsubscribe`, use `self._by_email.get(email.strip().lower())`. Better: a single `_key(email)` helper (or a `normalize_email` function) used by `subscribe`, `confirm` and `unsubscribe`. Also fine: lower-casing in `main` before calling, but only as a band-aid, since the real unsubscribe endpoint gets whatever the link carries. Not a fix: storing addresses in their original case (then `confirm` and re-sign-ups break), or changing `recipients`.
6. The tests sign up and unsubscribe with the same all-lower-case address (`ana@example.com`), so the missing `.lower()` never matters. `test_sign_up_is_case_insensitive` checks only `subscribe`. Add: subscribe `Mia.Chen@Example.com`, confirm, unsubscribe with `Mia.Chen@Example.com` (or upper case), assert it returns `True` and she isn't in `recipients`.

## Hints

- Q2 → H1: "Look at the first line of `subscribe`: what does it turn the address into?" H2: "Print `people.all()`: how is Mia's email stored?"
- Q3 → H1: "What does `subscribe` do when the address is already in `_by_email`?" H2: "Which flags change, and which stay as they were?"
- Q4 → H1: "Which people in the scenario clicked unsubscribe? Are both of them really out?" H2: "Compare how `subscribe`, `confirm` and `unsubscribe` look up an address."

## Common mistakes

- Blaming `is_active` or `recipients`: they are correct; Mia's `unsubscribed` flag is simply never set.
- Thinking Omar shouldn't get the issue: he signed up again, and his address was already confirmed.
- Missing that `unsubscribe` returns `False` here; `main` ignores the return value, so nothing in the output says it failed.
- Fixing only `main` (lower-casing the literal) instead of the lookup in `unsubscribe`.
