# Fixes from the full test, round 1 — DRAFT, not sent (waits for Josh's "send")

Josh, 12 Dec (his morning), after the full test's bug list: "you choose which to fix". This chat's choice, each fault confirmed in the code at `62ad42e` first (read-only; nothing run on his account):

| In this round | Why |
|---|---|
| The test harness's own worker | It ran scheduled jobs for every business during the test. Fixed first, so this round's own test runs are safe. |
| B-138 — a client can accept an archived or on-hold quote | Touches clients and makes a job and an invoice nobody asked for. |
| B-136 — Timesheets › Live crashes with no crew | Every brand-new business hits it. |
| B-139 — Create invoice on a job with no quote | A dead end on the money path. |
| B-142 — a record that can't be found stays on "Loading…" | A dead end. |
| B-140 — CRM set-up › New template does nothing | A dead button. |
| B-141 — a crew member on an office address | No data leaks; one guard in the office layout. |

**Not in this round, and why**
- **B-137 (credit note comes back on the balance invoice)** — the code does this on purpose: a credit note lowers "invoiced so far", so the amount returns on the next invoice. Whether a credit note should instead make the client pay less is a money rule — Josh's to decide, not a bug this chat may choose.
- **B-133, B-135** — parked by Josh.
- **C-1, C-2** — the crew chat's (`crew-chat-note-full-test-11-dec.md`).
- **The 666 old test sign-up rows** — waits for Josh's word.
- **A draft quote's link** (a quote sent, then reset to Draft, can still be accepted from the old link) — seen in the code while checking B-138; not reported, not asked; left alone.

---

## The message for Emergent

# Fixes from the full test, round 1 — the harness's worker first, then six faults

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. One round, seven parts, in this order, one commit each, one report. No prototype — nothing new is drawn. It is not an answer to any open point of yours or to your "next action items"; change nothing for those. **Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten. No backfill. Do not run the whole suite.**

**Before anything else, one fact in one line at the top of your reply:** is the database this pod uses the same one the published app uses, or a separate one — and how do you know? No address, key or password.

## Part 1 — The test harness's worker fires no scheduled job by the clock

**The fault:** `backend/scripts/run_tests.sh` starts `worker.py` beside the dry-run server, and that worker puts all 16 jobs on their normal clocks. Any test run that crosses a job's time runs it for every business in the database, sending switched off — so a real business's reminder or automation can be marked done with its message held back. In the full test: 09:07–09:13, five jobs.

**Until this part is committed, do not use `run_tests.sh` in this round** — start the dry-run server alone and run pytest against it.

**Show it first:** start the harness, wait two minutes, and show the harness worker's log running `fire_due_reminders`.

**The rule:**
1. In a test run, no scheduled job fires by the clock, for any business.
2. A test that needs a job calls that job's function itself for a TS_ business, as the ai_jobs tests already drive the poller.
3. The switch is set only by the harness process — never in `backend/.env`.
4. **The real worker is unchanged:** started without the switch it schedules the same 16 jobs with the same ids and times. One test proves both sides.
5. `tests/test_r63_worker.py`, and any other test that reads the harness worker, still passes — say which you changed and why.

## Part 2 — B-138: a client cannot accept a quote that is archived or on hold

**The fault:** `POST /public/estimate/{token}/accept` refuses only a quote already accepted or one being revised, and the client's page (`app/quote/[token].tsx`) hides Accept and Decline only when accepted or declined.

**Show it first (TS_):** send a quote, archive it, accept it from the client's link → Accepted, a job and a deposit invoice. The same for On hold.

**The rule:**
1. **Archived or On hold:** the server refuses both accept and decline (409) — "This quote is on hold. Please contact {business name}." / "This quote is no longer open. Please contact {business name}."
2. **Declined:** the server refuses accept (the page already offers none) — "This quote was declined. Please contact {business name}."
3. **The client's page, Archived or On hold:** the quote shows as now with no Accept and no Decline. The dark bar's small line, where "valid until …" reads, says "On hold — call {phone, or 'us'} to go ahead." / "No longer open — call {phone, or 'us'}." No new strip or banner.
4. **Draft, Sent, Viewed, Accepted: exactly as today.** The office's own Mark as › Accepted is unchanged. Restored, or taken off hold, the link works again.

## Part 3 — B-136: Timesheets › Live opens on a business with no crew

**The fault:** `GET /timeclock/live` answers `[]` when the business has no crew; `LiveTab.tsx` reads `live.not_signed_in.length` and crashes.

**Show it first (TS_):** a TS_ business with no crew → Timesheets › Live.

**The rule:** with no crew the server answers the same shape as always, with empty lists and zero counts. The tab shows its own empty states and does not crash on a missing list. Say what else reads this route; if a crew file does and would need a change, stop and say so.

## Part 4 — B-139: Create invoice on a job that has no quote

**The fault:** four places build `/admin/invoices?convert=${p.estimate_id}` — `app/admin/project/[id].tsx` (two), `app/admin/projects.tsx`, `components/project/detail/JobMoneyCard.tsx`. With no quote that is `convert=null`, a 404 and no invoice.

**Show it first (TS_):** a job made without a quote → Job money › Create invoice.

**The rule:**
1. **A job with a quote: as today.**
2. **A job with no quote:** the same button makes a hand-made draft invoice for that job — its job and its client on it, no lines — and opens it in the invoice builder. The same from "No invoice yet" on the job page and from the board when the job is moved to Invoiced.
3. `POST /invoices` takes a job only when it is this business's; another business's job id → not found.
4. `convert=null` is never built, and the invoices page ignores a `convert` that is not an id.
5. Say what Job money shows for that job afterwards. Change nothing there.

## Part 5 — B-142: a quote, invoice or job that can't be found says so

**The fault:** on a 404 the quote page stays on "Loading estimate…" (`Builder.tsx` throws on anything but 401/403), the invoice page on "Loading…", the job page blank (`load` swallows the error).

**The rule:** on a 404 the page shows "This quote can't be found." / "This invoice can't be found." / "This job can't be found." and one button back to its list. The same words for a made-up id and for another business's. On any other failure: "This … couldn't be loaded." and Try again.

## Part 6 — B-140: CRM set-up › New template opens a new template

**The fault:** `CommunicationSettings.tsx` posts a new email template with an empty subject and body; the server wants at least one character in each (422) and nothing shows.

**Show it first (TS_):** Email selected, then SMS selected.

**The rule:** New template shows a new template in the list, selected, its boxes empty and ready to type. Nothing with made-up filler text is saved. Saving with an empty subject or body shows the server's sentence beside the box. The server's rule stays. If the SMS side already does this, leave it alone.

## Part 7 — B-141: a crew member on an office address goes to the crew app

**The fault:** the guard in `app/admin/_layout.tsx` only sends a signed-out visitor to sign-in. A signed-in crew member gets the office shell, empty — every read is refused, nothing leaks.

**The rule:** a signed-in user who is not an office user, on any office address that is not public, is sent to the crew app's home — the address crew sign-in already lands on. Office users, owners and team admins: unchanged. Change the office layout only.

## Checks

**In-process, TS_ businesses, dry-run server:** Part 1's two-sided test; accept and decline refused for archived and on hold, accept refused for declined, sent and viewed still accept; `/timeclock/live` with no crew; a hand-made invoice for a job with no quote, and another business's job refused; the existing quote, invoice, timesheet and worker tests pass.

**On screen,** testing agent, 1440 then 1024; the client's page also at 390 × 664:
- Part 2: the client's page of an archived and of an on-hold TS_ quote — no buttons, the bar's line; a sent one still accepts;
- Part 3: Timesheets › Live with no crew, and with crew;
- Part 4: the three ways in on a job with no quote; a job with a quote as before;
- Part 5: the three pages with a made-up id and with the other TS_ business's id;
- Part 6: New template, Email and SMS;
- Part 7: a TS_ crew member on four office addresses; an owner and a team admin as before.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/full-test-fixes-1-report.md`, with the one-line database answer at its top. **What's new: one Draft card, "Fixes from the full test"** — in plain words what a customer notices (a quote on hold or archived can no longer be accepted from its link; Timesheets › Live on a new business; an invoice for a job with no quote; New template; a record that can't be found). Draft only — never publish. Save to GitHub and Publish are Josh's clicks.
