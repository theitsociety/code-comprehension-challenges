# 08 · Library loans — Python · Easy

**Pitch:** A library loan desk: members borrow up to three books for two weeks and pay a fee for each day a book comes back late.

## Question plan

1. **Entry point and flow.** "Walk me through `library.borrow(...)`: what does it check, and what does it change?"
2. **Data model.** "Where does the program keep which books a member has, and which books are on the shelf?"
3. **Trace.** "Ana returns Dune on April 18. How is her $0.75 late fee worked out?"
   - Follow-up: "What would the fee be if she brought it back in August?"
4. **Bug.** "Look at the 'Books on loan' section, and at why Ben couldn't borrow Ulysses. Does that look right?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_library.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `try_borrow` → `Library.borrow(member, title, on)`: refuses (`LoanRefused`) if the title isn't in `on_shelf`, or if `len(member.loans) >= MAX_LOANS` (3). Otherwise it creates a `Loan(title, due=on + 14 days)`, appends it to `member.loans` and removes the title from `on_shelf`. `try_borrow` prints the due date, or the refusal message.
2. Each `Member` has a `loans` list of `Loan(title, due)` and a running `fees_cents`. The `Library` only keeps a set `on_shelf` of titles; books on loan are found through the members' `loans` lists.
3. Dune was borrowed April 1, so due = April 15 (`LOAN_DAYS = 14`). `give_back` finds the loan in `ana.loans`, removes it, puts Dune back on the shelf and calls `late_fee_cents(due, on)` in `fees.py`: `days_late` = 3 (`max(0, …)` so early returns are free), × 25 cents = 75, capped at `MAX_FEE_CENTS` (1500). The fee is added to `ana.fees_cents` and returned. Follow-up: months late hits the cap, $15.00.
4. **Bug:** mutable default argument in `Member.__init__` (`library.py`): `loans: list[Loan] = []` is evaluated once, when the function is defined, so every member created without `loans` shares **the same list**. Ana's two books plus Ben's Hamlet make 3 loans in that one list, so Ben is refused Ulysses with "Ben already has 3 books" when he has only one. When Ana returns Dune it disappears from Ben's list too, and at the end both Ana and Ben show "Emma, Hamlet". Fees are right only because `fees_cents` is set fresh in `__init__`.
5. **Accepted fixes:** `loans: list[Loan] | None = None` and `self.loans = list(loans) if loans else []` (or `loans if loans is not None else []`). Also fine: `self.loans = list(loans)` keeping the default (copies the shared default, never mutates it), or turning `Member` into a dataclass with `field(default_factory=list)`. Not a real fix: raising `MAX_LOANS`, or passing `loans=[]` in `main.py` only (every other caller still shares the list).
6. Every test uses at most one member that borrows anything, and returns what it borrowed, so the shared list looks correct (and is empty again at the end). Add: two members each borrow books; each member's `loans` holds only their own; a fresh `Member` starts with `[]` after another member borrowed. Note: tests in one process share the default list too, so a leftover loan in one test can make an unrelated test fail.

## Hints

- Q3 → H1: "Open `give_back`, then `fees.py`." H2: "What's the due date of a loan made on April 1, and how many days after it is April 18?"
- Q4 → H1: "How many books does Ben actually have when he's refused? Where does `borrow` count them?" H2: "Look at how `Member.__init__` sets `self.loans` when no `loans` is passed. When is that `[]` created?"

## Common mistakes

- Blaming `MAX_LOANS` or the `>=` in `borrow`: the count is wrong, not the limit.
- Blaming `give_back` for removing the wrong loan: it removes the right loan from a list that Ana and Ben share.
- Thinking the late fee is wrong: 3 days × $0.25 = $0.75 is correct.
