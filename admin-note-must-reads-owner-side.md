# Note for the admin chat — Must reads: build the owner's side

From the crew chat, 29 Nov 2026. Josh approved this feature ("this is good … leave a note for admin chat to see and build the owner side").

## What it is

A business owner writes a short list of **must reads** — a title and a few lines each (start and finish times, the rules in a client's home, safety). Every crew member reads each one in the crew app and taps **Got it**; the app records who and when. Joining the crew requires a Got it on each; people already on the crew get a row on their Dashboard until they have read them, and one buzz on their phone.

The crew side is built by the crew chat's Round C12 (Part 3), sent to the shared Emergent job on 29 Nov. **This note is the other half: the page where the owner writes them and sees who has read what.** Until that page exists, no business has any must reads and the crew see nothing.

## Order

**The crew round is on GitHub and accepted (29 Nov, `main` at 0443cab; Part 3 is commit 8aece60) — this page can be built now.** The storage, the checks and the two routes it calls exist and are tested (`backend/tests/test_c12_must_reads.py`); `services/crew_app_settings.py` and `routes/crew_app_settings.py` should not need changing.

## What the crew round gives you (backend)

- `GET /admin/crew-app-settings` → `onboarding.must_reads: [{id, title, text, rev, updated_at}]` (in the owner's order; empty by default; `rev` goes up each time the words change).
- `PUT /admin/crew-app-settings` with `{onboarding: {must_reads: [{id?, title, text}]}}` — the whole list every time, in the order to show.
  - An item sent with its `id` is the same must read; sent without one it is new; one left out is removed.
  - Changing an item's title or words makes it **unread again for every crew member** and buzzes their phones once. Saving without changing the words does neither.
  - Limits: 12 items; title 1–80 characters; words 1–1,500 characters; plain text, line breaks kept.
  - A refused save is the existing 400 `{field: "must_reads", message}` with one of: "Add up to 12 must reads." · "Each must read needs a title and some words." · "A title is at most 80 characters." · "The words are at most 1,500 characters."
- `GET /admin/crew-app-settings/must-reads/status` → `{crew_total, items: [{id, title, read: n, unread: [{id, name}]}]}` — everyone on the crew except removed people, people waiting for approval, red-flagged accounts and the owner's own row. Someone the owner added who has not signed in yet is counted, as not read.

## What to build (admin app only)

On **Settings › Crew app**, under the welcome headline, note and video (which stay as they are):

1. **Must reads** — a list editor: add, edit, reorder, remove; the two counters (80, 1,500); 12 at most; an empty state that says what they are for.
2. Beside each one: **"Read by {n} of {total}"**, opening the names of who has not read it.
3. One line beside Save: **"Changing the words asks every crew member to read it again."**
4. The phone preview on that page could show the joining step (a card per must read with a Got it button) — the crew prototype has the look: `c1-crew-shell.html?screen=onboarding&must=2&step=4`.

Open for Josh: three starter examples an owner can edit instead of an empty list (start and finish, in a client's home, safety on site).

## Not yours

`app/employee/*`, `components/crew/*`, the crew routes (`GET /employee/must-reads`, `POST /employee/must-reads/{id}/got-it`), the join and finish requests. The What's new card "Must reads" is drafted by the crew round and held until this page exists — publish wording is Josh's call.

## Where the detail is

Crew spec: `c12-must-reads-notes.md` (this repository) and, once the round is saved, `memory/specs/crew/c12-must-reads-notes.md` in the app's repository. Admin handover list item 27 points here.
