# Note for the admin chat — Scope tick-off: build the owner's side

From the crew chat, 29 Nov 2026. Josh approved the feature and asked for this note ("give me the note").

## What it is

On a job in the crew app, each quoted line now has a tick. **One tick per line for the whole crew on the job**, with who ticked it and when; a second tap takes it off. Each area shows its count, the job shows a bar ("3 of 8 done"), and a new daily report starts from the lines that person ticked that day.

The crew side is built and accepted: crew Round C13, on GitHub `main` at 96da567 (code commit 361ed03). **This note is the other half: the owner seeing the progress.** Today no admin screen reads the ticks.

## What the crew round stores (on the job document)

- `scope_done`: `{ line_id: { by, by_name, at } }` — the employee id, their first name, a naive UTC ISO stamp. A key exists only while the line is ticked.
- `scope_log`: the last 200 changes, oldest first: `{ line_id, done: true|false, by, by_name, at }`.
- `GET /projects/{id}` (`routes/projects.py:1215`, `_serialize`) returns both. The two list routes (`GET /projects`, `/projects/board`) leave `scope_log` out and keep `scope_done`.
- Ticks never touch `updated_at` or the job's status.

## How the crew's counts are worked out (reuse it, so the owner's numbers match)

`routes/projects.py`: `_crew_scope` (:882) builds the areas and lines from the live quote; `_scope_ticks(out, est, p, me, tz)` (:957) adds `tickable`, `progress: {done, of}`, each area's `ticked` and each line's `done`. The rules inside it:

- A quote can be ticked only when it is in the current format: `isinstance(est.get("lines"), list) and not est.get("lineItems")`. Otherwise `tickable: false` and no counts.
- A line counts when its id is a string matching `[A-Za-z0-9_-]{1,64}` and it is the first line with that id. Optional lines the client did not choose are not in the list at all.
- Only lines the quote has today count. A tick on a line a revision removed stays in `scope_done` and is not counted.
- Added work (variations) has no ticks: its lines carry no id.
- The crew's line names and areas come from the quote, not from the job; `scope_done` alone gives ids, not names or totals.

## What to build (admin app)

1. **On the job** (`app/admin/project/[id].tsx`, and the drawer if it suits): a bar "{n} of {total} done", each area with its count, and each line marked done with "{first name} · {day}". A small "who ticked what, when" list from `scope_log` (it holds unticks too).
2. **On the job list** (`app/admin/projects.tsx`): a small "3 of 8" per job. The total needs the quote's lines as well as `scope_done`; the list already batches its reads (`_list_pre`, :122), so add it there rather than one read per job.
3. **An alert when a job is fully ticked**: a new key in `services/admin_alerts.py` `EVENTS` (the crew group), fired when a tick makes `progress.done == progress.of`. The one place that knows is the crew's POST, `crew_tick_scope_line` (`routes/projects.py:1007`): adding the single `admin_alerts.fire(...)` call there is fine; please change nothing else in that route.
4. A route of your own for the job's progress is the clean way to do 1 — for example `GET /projects/{id}/scope-progress`, built on `_crew_scope` and `_scope_ticks` so the numbers are the crew's — rather than recomputing in the browser.

For Josh to decide: whether the owner can tick or untick from the admin app, or only watch. The crew round assumes only crew on the job tick.

## Later, both chats

Ticks on added work: variation lines need an `id` when the variation is made (`routes/variations.py:132–141`); the crew side then shows ticks on them in a later crew round.

## Not yours

`app/employee/*`, `components/crew/*`, the crew routes under `/projects/mine/…` (apart from the one alert call in point 3), `_crew_scope` and `_scope_ticks` themselves (call them, do not change them — `tests/test_e_crew_scope.py` and `tests/test_c13_scope_ticks.py` pin their output). The What's new card "Tick off the work" is drafted by the crew round.

## Where the detail is

Crew spec `memory/specs/crew/c13-tickoff-notes.md` and report `memory/reports/roundC13-report.md` in the app's repository; the crew chat's verdict `roundC13-report.md` and handover item 28 in the notes repository.
