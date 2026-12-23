# 46 · Newsletter subscriptions — TypeScript · Easy

**Pitch:** A weekly newsletter: people sign up for sections, confirm their address, unsubscribe, and the app builds this week's send list.

## Question plan

1. **Entry point and flow.** "Walk me through how `main` ends up with the send list for issue #12. Which functions decide who is on it?"
2. **Data model.** "What does a `Subscriber` hold, and how does `SubscriberList` find one? What is the map keyed by?"
   - Follow-up: "What happens when someone signs up twice with the same address?"
3. **Trace.** "Omar unsubscribes and then signs up again the next day. Does he get issue #12? Walk me through it."
4. **Bug.** "Look at the send list for issue #12. Is everyone on it supposed to be there?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`subscribers.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` builds a `SubscriberList`, calls `subscribe` for six people, `confirm` for five addresses, `unsubscribe` twice, `subscribe` again for Omar, then `recipients(issue, people)` in `issues.ts`. `recipients` keeps subscribers where `isActive(s)` (confirmed and not unsubscribed) and at least one of `issue.sections` is in `s.sections`, sorted by email. `awaitingConfirmation` lists unconfirmed, not-unsubscribed sign-ups no older than `CONFIRM_WITHIN_DAYS` (7 days): only Raj.
2. `Subscriber` is an interface: `email`, `name`, `sections` (a `Set`), `signedUp`, and two flags, `confirmed` and `unsubscribed`. `SubscriberList.byEmail` is a `Map` keyed by the **normalized** address, `email.trim().toLowerCase()`; the stored `Subscriber.email` is that lower-case key too (that's why the output shows `mia.chen@example.com`). Signing up again with the same address (any case) finds the existing entry, clears `unsubscribed`, adds the new sections, and keeps `confirmed` as it was.
3. `unsubscribe('omar@example.org')` finds him (the address is already lower case) and sets `unsubscribed = true`. The second `subscribe` finds the existing entry under the same key, sets `unsubscribed = false` and adds 'jobs' to his sections (already there, so the `Set` doesn't change). He was confirmed earlier and that flag is kept, so `isActive` is true and he follows `jobs`: he is correctly on the list (4th line).
4. **Bug:** `SubscriberList.unsubscribe` in `subscribers.ts` looks up `email.trim()` without `.toLowerCase()`, unlike `subscribe` and `confirm`. The map key is `mia.chen@example.com`, the link sends `Mia.Chen@Example.com`, so the lookup misses, `unsubscribe` returns `false` (which `main` ignores) and nothing changes. Effect: Mia, who clicked unsubscribe, is still on the issue #12 send list; the list shows 4 people where it should be 3 (Ana, Lee, Omar).
5. **Accepted fixes:** in `unsubscribe`, use `this.byEmail.get(email.trim().toLowerCase())`. Better: a single helper function that normalizes an address, used by `subscribe`, `confirm` and `unsubscribe`. Also fine: lower-casing in `main` before calling, but only as a band-aid, since the real unsubscribe endpoint gets whatever the link carries. Not a fix: storing addresses in their original case (then `confirm` and re-sign-ups break), or changing `recipients`.
6. The tests sign up and unsubscribe with the same all-lower-case address (`ana@example.com`), so the missing `.toLowerCase()` never matters. "sign-up is case-insensitive" checks only `subscribe`. Add: subscribe `Mia.Chen@Example.com`, confirm, unsubscribe with `Mia.Chen@Example.com` (or upper case), assert it returns `true` and she isn't in `recipients`.

## Hints

- Q2 → H1: "Look at the first line of `subscribe`: what does it turn the address into?" H2: "Print `people.all()`: how is Mia's email stored?"
- Q3 → H1: "What does `subscribe` do when the address is already in `byEmail`?" H2: "Which flags change, and which stay as they were?"
- Q4 → H1: "Which people in the scenario clicked unsubscribe? Are both of them really out?" H2: "Compare how `subscribe`, `confirm` and `unsubscribe` look up an address."

## Common mistakes

- Blaming `isActive` or `recipients`: they are correct; Mia's `unsubscribed` flag is simply never set.
- Thinking Omar shouldn't get the issue: he signed up again, and his address was already confirmed.
- Missing that `unsubscribe` returns `false` here; `main` ignores the return value, so nothing in the output says it failed.
- Fixing only `main` (lower-casing the literal) instead of the lookup in `unsubscribe`.
