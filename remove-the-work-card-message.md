# Take "The work" off the job page (and its "n of N done" on Live Projects) — SENT 21 Dec on Josh's word

Josh, 21 Dec, with a screenshot of the job page's **The work** card ("Ticked off by your crew in the crew app", "0 of 7 done", one tick row per quote line): **"i no longer want to have the task process, take it away as i have took it away from the crew app."**

Checked at `067c48f`: the card is `components/project/detail/JobWorkCard.tsx`, used only on the job page (`app/admin/project/[id].tsx` ~175). Its `WorkBar` also draws the **"0 of 7 done"** line on each job in Live Projects (`app/admin/projects.tsx` ~137, from `scope_progress`). With the crew no longer ticking, both would read "0 of N done" for ever, so both go. The server's tick data, its routes and the "All work ticked off" alert are left alone: nothing is deleted, and the crew app belongs to the crew chat. The job page phone round, already queued, had a part for this card (Part 2.3), so this goes in as that round's first commit and Part 2.3 is skipped.

---

## The message for Emergent

# Take "The work" off the job page — the first commit of the job page phone round

**Do this as the first commit of the job page phone round (the next message after the quoting rules), before its Part 1. Skip that round's Part 2.3 (`JobWorkCard`): the card is gone.**

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

From the admin chat, on Josh's word: **"I no longer want to have the task process — take it away, as I have taken it away from the crew app."** It is not an answer to your "next action items". **Front end only. Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten, no route or data is deleted. Do not run the whole suite.**

1. **Job page** (`app/admin/project/[id].tsx` ~175): the **The work** card (`JobWorkCard`) goes, along with its History pop-up. The cards around it close up, and nothing else on the page moves.
2. **Live Projects** (`app/admin/projects.tsx` ~137, `Ticks`): the **"n of N done"** line with its small bar goes from each job, in every view (list, board, phone). Nothing else on the page changes.
3. If nothing else uses `JobWorkCard` / `WorkBar` after this, remove the file. Otherwise leave what's still used.
4. **Leave alone:** the server's tick data and routes, `scope_progress` in the job reads, the "All work ticked off" alert, the completion report, and anything the crew app or Lucy reads.

**Checks:** at 1440 and 390 (TS_ business): the job page has no The work card; Live Projects has no "n of N done" line; every other card is unchanged, as before / after pictures from a separate checkout (git worktree) show. Name in the report any test that looked for the card or the line and was updated.

**What's new:** no card. Say it in the job page round's report.
