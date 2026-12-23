# 08 · Library loans — TypeScript · Easy

**Pitch:** A library loan desk: members borrow up to three books for two weeks and pay a fee for each day a book comes back late.

## Question plan

1. **Entry point and flow.** "Walk me through `library.borrow(...)`: what does it check, and what does it change?"
2. **Data model.** "Where does the program keep which books a member has, and which books are on the shelf?"
3. **Trace.** "Ana returns Dune on April 18. How is her $0.75 late fee worked out?"
   - Follow-up: "What would the fee be if she brought it back in August?"
4. **Bug.** "Look at the 'Books on loan' section, and at why Ben couldn't borrow Ulysses. Does that look right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`library.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `tryBorrow` → `Library.borrow(member, title, on)`: refuses (throws `LoanRefused`) if the title isn't in `onShelf`, or if `member.loans.length >= MAX_LOANS` (3). Otherwise it creates a loan `{ title, due }` with `due` = 14 days after `on` (`addDays`), pushes it onto `member.loans` and deletes the title from `onShelf`. `tryBorrow` prints the due date, or the refusal message.
2. Each `Member` has a `loans` array of `Loan` objects (`title`, `due`) and a running `feesCents`. The `Library` only keeps a `Set` of titles, `onShelf`; books on loan are found through the members' `loans` arrays.
3. Dune was borrowed April 1, so due = April 15 (`LOAN_DAYS = 14`). `giveBack` finds the loan in Ana's `loans`, removes it with `splice`, puts Dune back on the shelf and calls `lateFeeCents(due, on)` in `fees.ts`: `daysLate` = 3 (`Math.max(0, …)` so early returns are free), × 25 cents = 75, capped at `MAX_FEE_CENTS` (1500). The fee is added to Ana's `feesCents` and returned. Follow-up: months late hits the cap, $15.00.
4. **Bug:** a shared mutable default in the constructor of `Member` (`library.ts`): the default value of `loans` is `NO_LOANS`, a module-level array that is created once, when the module loads, and `this.loans = loans` keeps a reference to it. So every member created without `loans` shares **the same array**, and `borrow` pushes into it. Ana's two books plus Ben's Hamlet make 3 loans in that one array, so Ben is refused Ulysses with "Ben already has 3 books" when he has only one. When Ana returns Dune it disappears from Ben's loans too, and at the end both Ana and Ben show "Emma, Hamlet". Fees are right because `feesCents` is a number that belongs to each member. `const` and `readonly` don't help: they stop reassigning the variable or field, not changing the array.
5. **Accepted fixes:** `this.loans = [...loans]` in the constructor (copies the shared default, never mutates it; also protects the array of a caller who passes one), or `loans: Loan[] = []` as the default and no `NO_LOANS` (a default value written in the parameter list is evaluated on every call, so each member gets a new array). Not a real fix: raising `MAX_LOANS`, passing `[]` in `main.ts` only (every other caller still shares the array), or `Object.freeze(NO_LOANS)` alone (then `push` throws).
6. Every test uses at most one member that borrows anything, and returns what it borrowed, so the shared array looks correct (and is empty again at the end). Add: two members each borrow books; each member's `loans` holds only their own; a fresh `Member` starts with `[]` after another member borrowed. Note: tests in one file share the module's `NO_LOANS` too, so a leftover loan in one test can make an unrelated test fail.

## Hints

- Q3 → H1: "Open `giveBack`, then `fees.ts`." H2: "What's the due date of a loan made on April 1, and how many days after it is April 18?"
- Q4 → H1: "How many books does Ben actually have when he's refused? Where does `borrow` count them?" H2: "Look at how the constructor of `Member` sets `this.loans` when no `loans` is passed. When is that array created?"

## Common mistakes

- Blaming `MAX_LOANS` or the `>=` in `borrow`: the count is wrong, not the limit.
- Blaming `giveBack` for removing the wrong loan: it removes the right loan from an array that Ana and Ben share.
- Thinking the late fee is wrong: 3 days × $0.25 = $0.75 is correct.
