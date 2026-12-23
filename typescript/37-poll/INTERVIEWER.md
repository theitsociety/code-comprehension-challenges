# 37 · Poll — TypeScript · Easy

**Pitch:** Quick polls for a community chat: a question with options, one vote per member, results as percentages.

## Question plan

1. **Entry point and flow.** "Walk me through what happens from `board.create(...)` to a line in the results."
2. **Data model.** "Where does a `Poll` remember who voted for what? How does it enforce one vote per member?"
3. **Trace.** "mehmet votes `'saturday'` and omar votes `'Sunday'` on the first poll. What happens in each case, step by step?"
4. **Bug.** "Look at the second poll in the output: ayse and lena couldn't vote, and the results say 5 votes. Is that right? What's going on?"
   - Follow-up: "Why does the first poll also say 5 votes, and why don't its percentages add up to 100?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`polls.test.ts` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `PollBoard.create(question, options)` builds a `Poll` with the id `poll-1`, `poll-2`, ... and stores it in `board.polls` → `cast` → `Poll.vote(member, option)` → at the end `render(poll)` (results.ts) → `tally(poll)` counts `poll.ballots` per option, `percent` = 100 × votes / `poll.ballots.size` (rounded to one decimal), and draws a bar of `#` per 5%.
2. `Poll.ballots`, a `Map` from member → chosen option. `vote` checks `closed`, matches the option with `matchOption` (case-insensitive, trimmed; throws `UnknownOption`), then throws `AlreadyVoted` if the member is already a key, else stores the ballot. The total in the results is `ballots.size`.
3. mehmet: `matchOption("saturday")` compares `"saturday"` with each option lower-cased → returns `"Saturday"` (the canonical spelling); mehmet isn't in `ballots` → `ballots.set("mehmet", "Saturday")`; main prints "mehmet voted 'saturday'" (it echoes what he typed). omar: no option matches "sunday" → `UnknownOption("Sunday")` before the duplicate check; nothing is stored; main prints "vote not counted".
4. **Bug:** the `Poll` constructor (`polls.ts`) uses a **shared mutable default**: `ballots: Map<string, string> = NO_BALLOTS`. `NO_BALLOTS` is one `Map`, created once when the module loads, so every poll created by `PollBoard.create` (which never passes `ballots`) shares **the same Map**, and `vote` writes into it (`const` only protects the variable, not the contents of the Map). ayse and lena voted on poll-1, so poll-2 sees them as `AlreadyVoted`; zeynep's and omar's votes on poll-2 land in the same Map. Both polls report 5 votes (`ballots.size` of the shared Map), and since `tally` skips choices that aren't this poll's options, the percentages don't add up to 100 (poll-1: 0 + 40 + 20; poll-2: 0 + 20 + 20).
5. **Accepted fixes:** a new Map per poll: `this.ballots = new Map(ballots);` in the constructor (a copy, so the loaded Map isn't shared either), or a fresh default, `ballots = new Map<string, string>()` instead of `NO_BALLOTS` (in TypeScript a default value written in the parameter list is evaluated again on every call). Doing both is best. Also fine: `PollBoard.create` passing `new Map()` explicitly, though the trap stays for the next caller, so the default should be fixed.
   - Not a fix: clearing `ballots` in `create` (wipes the other poll's votes too, since it's the same Map), or filtering in `tally` only (the "already voted" rejections stay).
6. Every test builds its poll with `lunchPoll(...)`, which always passes its **own** Map, so the default is never used, and no test makes two polls. Add: create two polls with `PollBoard.create`, have the same member vote in both → both votes accepted and each poll's `ballots` has one entry; also that a new poll's results total 0.

## Hints

- Q3 → H1: "Read `matchOption` line by line." H2: "Which check comes first in `vote`, the option or the duplicate?"
- Q4 → H1: "ayse hadn't voted on poll-2 yet. Which Map did `vote` look her up in, and where did that Map come from?" H2: "Look at the default value of `ballots` in the `Poll` constructor. When is that Map created?"

## Common mistakes

- Blaming `tally` or `render` for the totals: they report what's in `ballots` correctly.
- Thinking `matchOption` causes the "already voted" errors (lena typed lower-case "interviews", but the duplicate check is by member).
- Copying the Map inside `tally` or `render`: the polls still share one Map, so votes are still rejected. (`this.ballots = new Map(ballots)` in the constructor with the `NO_BALLOTS` default kept does work, since each poll gets its own copy; ask the candidate to explain why.)
