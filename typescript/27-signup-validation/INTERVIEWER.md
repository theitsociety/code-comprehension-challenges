# 27 · Sign-up form — TypeScript · Easy

**Pitch:** The back end of a sign-up form: username and password rules, friendly error messages, and no two accounts with the same name.

## Question plan

1. **Entry point and flow.** "Walk me through `signUp(store, rawUsername, email, password)`. What gets checked, and when is the account created?"
   - Follow-up: "Why are all the messages collected in an array instead of returning at the first problem?"
2. **Data model.** "How does `AccountStore` keep accounts? What is the key of `accounts`, and why?"
3. **Trace.** "Take the attempt `'9lives'` with email `cats.example.com`. Which messages come out, and from where?"
4. **Bug.** "Look at the accounts list at the end, and at alice's first sign-up. Is that right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`signup.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `signUp(store, ...)` (accounts.ts): strips the username → `usernameProblems` + `passwordProblems` (rules.ts) → adds an email message if there's no `@` → only if there are no messages yet, `store.isTaken(username)` → if any messages, `{ ok: false, messages }`; else `store.add({ username, email, passwordHash: hashPassword(password) })` and `{ ok: true, messages: ["Welcome, ...!"] }`. Collecting all messages lets the form show every problem at once, so the user can fix everything in one go.
2. `accounts` is a `Map` from the **lower-case** username to an `Account` (`username` as typed, for display; email; a password hash). The comment at the top of the file says usernames are case-insensitive, so "Alice" and "alice" must map to the same key. `add` stores under `account.username.toLowerCase()`.
3. `usernameProblems("9lives")`: length 6 is fine, characters are fine, first char `9` is not a letter → "Username must start with a letter." `passwordProblems("catsandcats", "9lives")`: 11 chars OK, no digit → "Password needs at least one digit.", has letters, doesn't contain "9lives". Then `signUp` sees no `@` in `cats.example.com` → "Please enter a valid email address." Three messages, `isTaken` is skipped, FAIL.
4. **Bug:** `AccountStore.isTaken` (accounts.ts) checks `this.accounts.has(username)` with the name **as typed**, but `add` stores keys in **lower case**. So "Alice" isn't found (the key is "alice"), the check passes, and `add` writes the new account under the key "alice", **overwriting** the real alice's account. In the output: "OK 'Alice' Welcome, Alice!", the accounts list no longer contains alice@example.com, the "alice" account now belongs to mallory@example.net with a different password hash, and the real alice is told "That username is already taken." when she tries again. An account takeover.
5. **Accepted fixes:** `return this.accounts.has(username.toLowerCase())` in `isTaken`. Alternatives: lower-case the username once in `signUp` before the check (but then display name changes unless kept separately), or have `add` refuse to overwrite an existing key (good defence in depth, but `isTaken` must still be fixed so the user sees the right message). NOT a fix: lower-casing only in `add` (already done) or only in `main`.
6. The test only signs up "dana" twice with **the same case**, so looking up "dana" finds the key "dana". No test uses a different case. Add: sign up "alice", then "Alice" → expect FAIL with "That username is already taken." and the store still holds exactly one account with alice's email. Bonus: assert `add` never replaces an existing account.

## Hints

- Q3 → H1: "Run the three checks one by one: username, password, email." H2: "Is `9` a letter? Is there a digit in `catsandcats`?"
- Q4 → H1: "Whose email is next to the alice account at the end?" H2: "Compare the key `add` stores with the value `isTaken` looks up."

## Common mistakes

- Blaming the rules in `rules.ts`: "Alice" is a valid username; the problem is the duplicate check.
- Saying "it just created a second account": it didn't; the accounts list has three entries, alice's account was overwritten.
- Fixing only `main` (lower-casing the input there): other callers of `signUp` would still have the bug.
