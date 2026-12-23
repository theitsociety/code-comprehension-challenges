# 16 · Address book — TypeScript · Easy

**Pitch:** An address book that merges contacts imported from two devices and lets you search by name, email or tag.

## Question plan

1. **Entry point and flow.** "Walk me through `main`: what happens between importing the contacts and printing the address book?"
   - Follow-up: "When does `mergeDuplicates` decide that two records are the same person?"
2. **Data model.** "What does a `Contact` hold, and what does `mergeFrom` do when two records are merged?"
3. **Trace.** "Take the two Chloe Park records. Walk me through what `mergeDuplicates` does with them."
4. **Bug.** "Look at the search results for 'ben work' and 'lima family'. Are those the contacts you'd expect?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`address-book.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` adds the 8 records from `LAPTOP` and `PHONE` to an `AddressBook` (`add` just pushes), calls `mergeDuplicates()`, prints `sortedByName()`, then calls `search(query)` for three queries. `mergeDuplicates` builds a `Map` from `duplicateKey(contact)` to the first record seen with that key; later records with the same key are folded in with `mergeFrom` and their names returned. Key: the email trimmed and lower-cased if there is one, otherwise the phone normalized to its last 10 digits, otherwise the lower-cased name.
2. `Contact` is a class: `name`, `email`, `phone` (strings, possibly empty) and `tags` (a `Set`, a new one per contact, built from the array passed in). `mergeFrom(other)` keeps this record's email/phone and only takes the other's when its own is empty (`||=`); the other's tags are added to the set. `searchableText` joins name, email and sorted tags in lower case, which is what search looks at.
3. The laptop Chloe (`415.555.0199`, gym) comes first: no email, so the key is `normalizePhone` → `4155550199`, and she's stored in `kept`. The phone Chloe (`(415) 555-0199`, friends) gets the same key, so `first.mergeFrom(contact)` runs: phone stays `415.555.0199`, tags become gym and friends, and "Chloe Park" is added to the merged list. Result: 8 records → 5 contacts, merged names Chloe Park, Ana Lima, Ben Ortiz.
4. **Bug:** `matches` in `address-book.ts` returns `true` as soon as **any** word of the query is found (an early `return` inside the loop), while its comment promises that **every** word must match. "ben work" finds 3 contacts: Ben Ortiz (correct), plus Dana Reyes (only "work") and Ben Carter (only "ben", a family contact). "lima family" finds Ana Lima and also Ben Carter (only "family"). Each should return exactly one contact.
5. **Accepted fixes:** flip the loop: `if (!text.includes(word)) { return false; }` inside the loop and `return true` after it; or `return query.trim().toLowerCase().split(/\s+/).every((word) => text.includes(word))`. Not a fix: `some` instead of `every` (that is what the code does now), changing `searchableText`, or searching for the whole query string as one substring ("ben work" would then find nobody).
   - Side-effect check: an empty query matches everyone, before and after the fix (splitting `''` gives one empty word, and every text includes it); that's fine or can be guarded, worth mentioning but not required.
6. The search tests only use one-word queries ("work", "ANA"), where "any word" and "every word" behave the same. Add: a book with Ben Ortiz (work), Dana Reyes (work) and Ben Carter (family); `search('ben work')` must return only Ben Ortiz. Optionally test `matches` directly for a contact that matches one word but not the other.

## Hints

- Q3 → H1: "What does `duplicateKey` return for a contact with no email?" H2: "Run `normalizePhone` on both Chloe numbers by hand."
- Q4 → H1: "Read the comment above `matches`, then read its loop." H2: "For Ben Carter and the query 'ben work', what happens on the first pass of the loop?"
- Q6 → H1: "How many words are in each query the tests use?" H2: "Which kind of query would behave differently with 'any word' and 'every word'?"

## Common mistakes

- Blaming the merge: the address book after merging is right (5 contacts); the extra results come from search.
- Blaming `searchableText` because it includes the email or tags; the text is fine, the decision in `matches` is wrong.
- Moving `return false` into an `else` of the `if` (returns after the first word either way), so only the first word is ever checked.
- Suggesting a case fix (`toLowerCase()`): matching is already case-insensitive.
