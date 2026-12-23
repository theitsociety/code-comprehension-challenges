# 40 · Chat unread counts — Python · Medium

**Pitch:** A team chat sidebar: unread counts and @mention badges per channel, cleared when you open the channel.

## Question plan

1. **Entry point and flow.** "Walk me through `server.post(...)`: what gets stored, and what changes for the author?"
2. **Data model.** "How does the app know what someone has read? What's the key of `_last_seen`, and what does a `Channel` have besides its name?"
3. **Trace.** "cem posts `@here tagging the release at 14:00` in #release. Follow it until alice's sidebar shows `#release @1`."
4. **Bug.** "Compare alice's sidebar at 09:45 and at 10:00. She opened #general and #release in between. Is that right?"
   - Follow-up: "Then why does her #release badge clear at 10:25?"
5. **Fix.** "What would you change? Paste the lines."
6. **Tests.** "`test_unread.py` passes, including a test of the read marker. Why didn't it catch this, and what test would you add?"

## Answer key

1. `ChatServer.post(author, channel_name, text)` → `find(channel_name)` (strips `#`, matches `Channel.name`) → membership check (`PermissionError`) → `Message(next id, channel.id, author, text)` appended to `self.messages` → `read_state.mark_read(author, channel.id, message.id)`, so the author's marker moves up to their own message and everything before it counts as read. (Own messages are also left out of the count in `badge`.)
2. `ReadState._last_seen`: `(member, channel) → id of the last message seen`; markers only move forward. A `Channel` has a stable `id` ("C01") and a display `name` ("general") that can be renamed. Messages store `channel_id`. `badges.badge` reads `last_seen(member, channel.id)` and counts messages in that channel with `id > seen` and `author != member`; mentions are `@name` or `@here` (`Message.mentions`). The label is `@n` if any mention, else the count, else empty.
3. `post("cem", "#release", ...)` → message id 6 in C03, cem's marker for C03 moves to 6. In `main`, `print_sidebars` → `sidebar(server, "alice")` → for each channel alice is in → `badge(server, "alice", channel)`: for C03, alice's `last_seen` is 0 → unread = messages 5 and 6 (both from cem) → message 6 contains `@here` → `mentions` = 1 → label `@1`.
4. **Bug:** `ChatServer.open_channel` (`chat.py`) calls `mark_read(member, channel_name, ...)`: it stores the marker under the channel's **name** ("#general"), but `badges.badge` (and `post`) look markers up by `channel.id` ("C01"). So opening a channel writes to a key nobody ever reads; the read markers keyed by id never move. In the output, the 10:00 sidebars are identical to 09:45: alice still shows `#general @1` and `#release @1` although she just opened both (main even prints the four #general messages she read). (bob's `#random -` proves nothing: the only message there is his own.) Follow-up: at 10:25 alice's #release clears because she **posted** there, and `post` marks read with `channel.id`, the right key.
5. **Accepted fixes:** in `open_channel`, `self.read_state.mark_read(member, channel.id, history[-1].id)`. Also fine: a `ReadState` API that takes a `Channel` object instead of a string, so the key can't be mixed up (a bigger change, OK if explained).
   - Not a fix: changing `badges.badge` to look up by name (then `post`'s markers stop working, and renaming a channel would lose everyone's markers).
6. The tests call `read_state.mark_read("ana", "C01", ...)` **directly with the id**, and the `open_channel` test only checks the returned history, never the badge afterwards. Add: post a message, `open_channel("ana", "#general")`, then `badge(...)` for ana → unread 0 and label "". Bonus: a new message after opening counts as 1.

## Hints

- Q3 → H1: "Start in `badges.sidebar`, then `badge`." H2: "What's alice's `last_seen` for C03 at 09:45, and which messages have a bigger id?"
- Q4 → H1: "Which method should have changed alice's markers between the two sidebars, and what key does it write?" H2: "Compare the second argument of `mark_read` in `post` and in `open_channel` with what `badge` passes to `last_seen`."

## Common mistakes

- Blaming the "only move forward" check in `mark_read` (it works; the marker is just written under another key).
- Blaming `find` or the `#` prefix: `find` handles both "#general" and "general".
- Thinking the 10:25 #release clear proves `open_channel` works: it comes from `post`.
- Fixing `badge` to use `channel.name`: breaks the markers set by `post`.
