# 37 · Poll — Python · Easy

**Pitch:** Quick polls for a community chat: a question with options, one vote per member, results as percentages.

## Question plan

1. **Entry point and flow.** "Walk me through what happens from `board.create(...)` to a line in the results."
2. **Data model.** "Where does a `Poll` remember who voted for what? How does it enforce one vote per member?"
3. **Trace.** "mehmet votes `'saturday'` and omar votes `'Sunday'` on the first poll. What happens in each case, step by step?"
4. **Bug.** "Look at the second poll in the output: ayse and lena couldn't vote, and the results say 5 votes. Is that right? What's going on?"
   - Follow-up: "Why does the first poll also say 5 votes, and why don't its percentages add up to 100?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_polls.py` passes. Why didn't it catch this, and what test would you add?"

## Answer key

1. `main` → `PollBoard.create(question, options)` builds `Poll(f"poll-{n}", question, options)` and stores it in `board.polls` → `cast` → `Poll.vote(member, option)` → at the end `results.render(poll)` → `tally(poll)` counts `poll.ballots` per option, `percent = 100 * votes / len(poll.ballots)`, and draws a bar of `#` per 5%.
2. `Poll.ballots`, a dict member → chosen option. `vote` checks `closed`, matches the option with `_match_option` (case-insensitive, stripped; raises `UnknownOption`), then raises `AlreadyVoted` if the member is already a key, else stores the ballot. The total in the results is `len(ballots)`.
3. mehmet: `_match_option("saturday")` compares `"saturday"` with each option lower-cased → returns `"Saturday"` (the canonical spelling); mehmet isn't in `ballots` → `ballots["mehmet"] = "Saturday"`; main prints "mehmet voted 'saturday'" (it echoes what he typed). omar: no option matches "sunday" → `UnknownOption("Sunday")` before the duplicate check; nothing is stored; main prints "vote not counted".
4. **Bug:** `Poll.__init__` (`polls.py`) has a **mutable default argument**: `ballots: dict[str, str] = {}`. The `{}` is created once, when the function is defined, so every poll created by `PollBoard.create` (which never passes `ballots`) shares **the same dict**. ayse and lena voted on poll-1, so poll-2 sees them as `AlreadyVoted`; zeynep's and omar's votes on poll-2 land in the same dict. Both polls report 5 votes (`len(ballots)` of the shared dict), and since `tally` skips choices that aren't this poll's options, the percentages don't add up to 100 (poll-1: 0 + 40 + 20; poll-2: 0 + 20 + 20).
5. **Accepted fixes:** default to `None` and create a new dict per poll: `ballots: dict[str, str] | None = None` and `self.ballots = dict(ballots) if ballots else {}` (or `ballots if ballots is not None else {}`). Also fine: `PollBoard.create` passing `ballots={}` explicitly, though the trap stays for the next caller, so the default should be fixed.
   - Not a fix: clearing `ballots` in `create` (wipes the other poll's votes too, since it's the same dict), or filtering in `tally` only (the "already voted" rejections stay).
6. Every test builds its poll with `lunch_poll(...)`, which always passes its **own** dict, so the default is never used, and no test makes two polls. Add: create two polls with `PollBoard.create`, have the same member vote in both → both votes accepted and each poll's `ballots` has one entry; also that a new poll's results total 0.

## Hints

- Q3 → H1: "Read `_match_option` line by line." H2: "Which check comes first in `vote`, the option or the duplicate?"
- Q4 → H1: "ayse hadn't voted on poll-2 yet. Which dict did `vote` look her up in, and where did that dict come from?" H2: "Look at the default value of `ballots` in `Poll.__init__`. When is that `{}` created?"

## Common mistakes

- Blaming `tally` or `render` for the totals: they report what's in `ballots` correctly.
- Thinking `_match_option` causes the "already voted" errors (lena typed lower-case "interviews", but the duplicate check is by member).
- Copying the dict inside `tally` or `render`: the polls still share one dict, so votes are still rejected. (`self.ballots = dict(ballots)` in `__init__` with the `{}` default kept does work, since each poll gets its own copy; ask the candidate to explain why.)
