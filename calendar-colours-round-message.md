# Calendar colours round (parking lot 52) — SENT 2 Jan 2027 ~08:30 UTC on Josh's "published, send the calendar colours round"

Josh, 2 Jan: "all booking colours should follow the same colour patterns that are in the app. make sure the connectors and the lucy know this". App colours, from `frontend/components/calendar/categories.ts` CAT_META and the Show filter: Jobs & crew (project) #2E9E5B green · Meetings & site visits (meetings) #3E86C7 blue · Reminders & follow-ups (reminder) #7E6FC0 purple · Money due (billing) #D9564C red · Birthdays (birthday) #C4699A pink · Documents (documents) #B23A31 dark red.

Google event colours are a fixed set, so these are the closest:
- Basil `10` green;
- Peacock `7` blue;
- Lavender `1` purple;
- Tomato `11` red;
- Flamingo `4` pink.

Outlook uses its built-in colour categories, which need no new Microsoft permission. Backend only: no screen changes, so no preview. Base GitHub `main` `4573e3d`. Lucy reads the connector's REGISTRY (`services/lucy_tools.py` line 1), so one wording change covers both.

Folded in:
- the one-hour copy of a multi-day timed event with no end time (EST-0064);
- the sync nudge firing on builder autosaves.

---

## The message for Emergent

# Calendar copies in the app's colours, and two small calendar-sync fixes

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

From the admin chat, on Josh's word. The two-way calendar is live, and Josh is using it. Read at **GitHub `main` `4573e3d`**. Backend only; no screen changes.

- **Nothing under `app/employee/*` or `components/crew/*`.**
- **No backfill,** apart from the existing copies taking their colour, as part 1 says.
- **Never git stash.**
- **Nothing in tests reaches Google or Microsoft.** Use the in-process fake in `tests/fake_cloud.py`.

## 1. The copies take the app's colours

Josh: "all booking colours should follow the same colour patterns that are in the app". The Show filter on the app's calendar is the pattern:

| App category (key) | App colour | Google `colorId` | Outlook category |
|---|---|---|---|
| Jobs & crew (`project`) | green | `10` (Basil) | `Green category` |
| Meetings & site visits (`meetings`) | blue | `7` (Peacock) | `Blue category` |
| Reminders & follow-ups (`reminder`) | purple | `1` (Lavender) | `Purple category` |
| Money due (`billing`) | red | `11` (Tomato) | `Red category` |
| Birthdays (`birthday`) | pink | `4` (Flamingo) | `Orange category` |
| Documents (`documents`) | dark red | `11` (Tomato) | `Red category` |

**Which category each copy gets** (`services/calendar_sync.py`):
- A **job** is `project`.
- A **reminder** and a **quote follow-up** are `reminder`.
- An **event** takes its own `category`. With none, or one not in the table, it's `meetings`, as the app shows it (`catOfEntry`).

**How it's written:**
- **Google:** `colorId` on create and update.
- **Outlook:** `categories: ["<name>"]` on create and update. Use Outlook's built-in category names exactly as above, with no new permission. A mailbox that has renamed or removed one shows the name without colour; that's fine.
- **Part of the hash.** So every existing copy is rewritten once, within the usual 200 writes a run, and takes its colour.
- **Not read back.** A colour changed in Google or Outlook doesn't come back to the app, and the next rewrite of that copy puts the app's colour back.

## 2. The connector and Lucy say which category gives which colour

Lucy uses the connector's REGISTRY (`services/lucy_tools.py`), so one change covers both.
- In `services/connector_tools.py`, give `_EVENT_PROPS["category"]` a description:
  > "Sets the colour, the same in the app and in its copy in Google or Outlook: meetings = blue (Meetings & site visits: site visits, quote visits, meetings, appointments) · reminder = purple (Reminders & follow-ups) · project = green (Jobs & crew: a job-related booking that isn't the job's own working days) · billing = red (Money due) · birthday = pink (Birthdays). Pick it by what the booking is."
- Add one sentence to the `create_event` and `update_event` descriptions: "The category sets its colour everywhere: blue for site visits and meetings, purple for reminders, green for job bookings."
- Leave the enum and everything else in those tools as they are. If Lucy's own prompt describes calendar events anywhere, add the same one sentence there.

## 3. A multi-day timed event with no end time

Today it's copied as one hour on its first day. For example, the app shows "EST-0064 …" across 25–28 Jan from 8:00, but its copy is 8–9am on the 25th only, because `_times` adds 60 minutes when there's no `end_time`.

**The fix:** an event with a start time, no end time, and an `end_date` after its `start_date` is copied as an **all-day bar over its days**. The first line of the copy's notes reads "Starts 8:00am", in the business's time-format words.

**Reading back:**
- A date change made to that copy in Google or Outlook comes back, and the app keeps its start time.
- The copy being all-day never turns the app event into an all-day one.
- `expected()` and the hash must give this same shape, so the copy doesn't read as changed on every run.

Single-day events without an end time keep the one hour, as today.

## 4. No sync run for the builder's autosaves

`server.py`'s middleware nudges a sync run on any non-GET under `/api/estimates`. That includes every autosave while a quote is edited, so a business with sync on gets a run every few seconds.

**The fix:** for estimates, nudge only on quote follow-up writes (`/api/estimates/{id}/followups…`). Leave `/api/events`, `/api/reminders` and `/api/projects` as they are; the 2-minute worker still catches everything else.

## Checks

**Add to `test_calendar_sync.py`** (fake calendar calls, TS_ only):
- On create, a job, a meetings event, a project event, a reminder and a follow-up each carry the right Google `colorId` and the right Outlook category.
- An event with no category gets blue.
- A copy made before this round is rewritten once with its colour, then left alone.
- A colour changed on the fake side doesn't change the app.
- A multi-day timed event with no end time becomes an all-day copy over its days, with "Starts …" in its notes.
  - A date change on the fake side comes back with the start time kept.
  - A second run makes no write.
- `PUT /api/estimates/{id}` doesn't nudge. `POST /api/estimates/{id}/followups` does.
- The connector's `create_event`, `update_event` and the `category` description carry the colour wording, and Lucy's tool list shows the same text.

**Also run** the calendar-sync, calendar feed, events, follow-ups, connector and Lucy files you used before, and give the counts.

**One older failing test.** `test_fixF_part2.py::test_unit_prep_note_and_prep_show_round_trip_and_print` has failed since the quick-fixes round. Your C25 report says it fails the same way on the code before C25. That round's B-176 change shows the coat count only on m² and lineal lines, or on a line with a paint product.
- If the test still expects coats on a line that B-176 now leaves without them, change **only that expectation** to the B-176 rule and say so.
- If the app prints something wrong, don't change the test. Say what.
- Either way, it's the only test change outside this round's own.

Remove every row you seeded.

## What's New

**No card.** Don't write to the What's New draft.

## Rules

- **Nothing from your suggestion list.** Nothing outside this brief.
- **No key, password or admin id** in any reply.
- **Never copy `backend/.env` anywhere,** a temporary worktree included. Your C25 run copied it into `/tmp/wt_head`: delete that copy and its worktree now, and use the dry-run settings (`test_reports/dry_env.sh`) for any "before" run.
- **Commit:** only the files this round touches, the tests, and the report: `memory/reports/calendar-colours-report.md`.
- **Save to GitHub and Publish are Josh's clicks.**
