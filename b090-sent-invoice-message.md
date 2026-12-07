# B-090 — a sent invoice went back to Draft and pulled in every approved variation — SENT to Emergent 7 Dec 19:44 UTC on Josh's "send" (the stricter rule, as recommended; he raised no objection)

Josh's bug list of 26 Nov, given to this chat 7 Dec ("please check before fixing them"): INV-0014 was sent on 19 Nov; on 26 Nov its stored status was Draft; being a draft it recalculated on open and pulled in all five approved variations, four of them already on the next invoice; unticking them saved but every reload added them back; "Record payment" was refused on a draft. "Not known: what moved INV-0014 back to draft."

## What the code shows (app repo `3bb3f49`, read-only; Josh's account not looked at)

**What can put a sent invoice back to Draft — two doors, both the same route**
- `PATCH /invoices/{id}/status` with `draft` (`routes/invoices.py`, `patch_invoice_status`). It refuses only when a payment is recorded (B-043). A sent, unpaid invoice goes back to Draft with no question, **and the route writes no event**, so nothing on the invoice says who did it or when.
  - **The Invoices list › side panel › Mark as › Draft** (`app/admin/invoices.tsx`) — offered on every invoice.
  - **Lucy and the connector** — the tool `set_invoice_status` ("Mark an invoice draft or archived") calls the same route (`services/connector_tools.py`, `w_set_invoice_status`; Lucy uses the same tools).
- Nothing else found: the save route (`PUT`) never changes a status except paid/partial with no payment and no sent date; sending, reminders, the client's view, online payment, credit notes, Xero/MYOB, a quote leaving Accepted and Reset to draft do not set an invoice to Draft.

**Approving a variation is not the trigger.** `routes/variations.py` does not write to any invoice. The variation's `draft_invoice_id` is worked out on read (`routes/projects.py`, the cost snapshot): it names whichever **draft** invoice carries that variation's line. It pointed at INV-0014 *because* INV-0014 was already a draft that had pulled the line in — an effect, not the cause.

**So what moved INV-0014 is one of the two doors above**, after the client viewed it on 24 Nov (a view or a reminder on a draft would itself have turned it back to Viewed or Sent) and before 26 Nov. The invoice keeps no trace; a call by Lucy or the connector is in the AI audit log (`/admin/ai-audit-log`, tool `set_invoice_status`) — Josh can look there; this chat does not read his account.

**Why the draft pulled in all five variations** (`routes/invoices.py`, `get_invoice`; `services/invoice_lines.py`, `schedule_plan`, `lines_for_kind`)
- A draft milestone or balance invoice with no payment is **recalculated every time it is opened**: its lines are rebuilt from the payment schedule plus every "open" variation, and replace the stored lines whenever the amounts differ. The test is the stored status only — an invoice that was once sent and is a draft again is rebuilt like any new draft.
- "Open" means approved after the first raised invoice and **not on a raised invoice**. A variation carried by **another draft** still counts as open — so two drafts of one quote each take every open variation. That is how four variations sat on INV-0014 and INV-0016 at once.
- **Unticking never sticks.** The editor says "Approved variations · on this invoice unless you untick them"; unticking removes the line and saves, but the next open rebuilds the lines with every open variation, so it is back.

**Around it**
- The editor's status pill is worked out from the due date and the old sent date before it looks at the stored status (`components/invoice/v2/invModel.ts`, `displayStatus`) — so a draft with an old sent date reads "Overdue" there while the list says "Draft · not sent".
- "Record payment" is refused on a draft — correct for a real draft; here it was the symptom.

## The three older ones Josh lists as still applying (26 Nov — before Fix Round K was built)

- **B-082 — the job keeps a completed date while In progress.** Fixed going forward by Fix Round K (`services/job_status.py`, `clears_completed_date`): the date goes when a job leaves Done, **and also on any status save of an unfinished job that still carries one**. A job that was already in that state stays so until its status is next saved — by hand: set that job's status once more (On hold, then In progress); the date clears with a "Reopened" line.
- **B-080 — INV-0013 still points at the deleted job.** Fixed going forward (`routes/projects.py`: deleting a job unlinks its invoices; a new job takes the quote's invoices linked to no job or to a deleted one). An invoice left pointing at a job deleted **before** the fix, whose quote already has its new job, is not touched by either. Part 4 below.
- **B-087 — each $320 variation counted as $320 including GST.** Fixed going forward (`services/variation_money.py`): a variation is stamped plus-GST or GST-inclusive from its quote when it is made. Variations made before keep their old reading by design, and an approved variation cannot be edited. Correcting the existing ones is a decision about what those clients were told — **open with Josh, not in this draft.**

## Choices made in this draft

1. **A sent invoice cannot go back to Draft by anyone** — Josh, Lucy or the connector. To change one: Credit and re-issue (exists). The alternative — keep Josh's own "Mark as › Draft" and close only the AI's — is his call; this draft takes the stricter rule.
2. **Every status change is written on the invoice** — from, to, who — so the next "what moved it" has an answer.
3. **A variation is offered to one invoice at a time,** and an untick stays.
4. **No backfill.** Nothing is run over invoices that exist.
5. **Lucy's and the connector's own code is not touched** — the rule lives in the route they call; they relay its sentence.
6. **No prototype:** no screen is redrawn — a refusal sentence, an untick that stays, a pill that matches.

## Correction sent 7 Dec 19:51 UTC — Josh: "I want the Mark as Draft"

Sent to Emergent while B-090 was being built (its Part 1 with the stricter rule was already committed). **Part 1, point 1 now reads:** the signed-in admin's own Mark as › Draft on a sent, unpaid invoice works as before the round; Lucy and the connector's `set_invoice_status` is refused for a sent invoice — "{number} has been sent, so it can't be set back to Draft from here. You can do that yourself in Invoices › Mark as › Draft, or use Credit and re-issue." If the route cannot tell them apart, the one change allowed in the connector's file is a guard inside `w_set_invoice_status`. Unchanged: the status event, and an invoice that was ever sent is never rebuilt on open — so a sent invoice Josh marks Draft keeps its lines and total. The What's new card becomes "A sent invoice stays as you sent it". The message below is the brief as first sent.

---

## The message for Emergent

# B-090 — a sent invoice stays sent; a draft takes each variation once; an untick stays

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat, on Josh's word. One round, three commits in this order, one report at the end. No file is coming with it. It is not an answer to any open point of yours or to your "next action items" (the crew screen's double listing included); change nothing for those.

**What happened on Josh's side:** an invoice sent on 19 Nov was a Draft a week later. As a draft it was rebuilt on open and took all five approved variations — four already on the next invoice. Unticking them saved, and every reload put them back. Nothing on the invoice said what had moved it.

**From the code:** `PATCH /invoices/{id}/status` accepts `draft` for any invoice without a payment and writes no event; `get_invoice` rebuilds any draft milestone / balance invoice on open; `schedule_plan` counts a variation as open unless a **raised** invoice carries it, so two drafts both take it; the rebuild ignores what was unticked.

**Nothing under `app/employee/*` or `components/crew/*`. Lucy's and the connector's tools and words are not touched (`services/connector_tools.py`, `ai_routes.py`). No stored row is rewritten except as Part 4 says. No backfill.**

## Part 1 — A sent invoice stays sent

**Where:** `routes/invoices.py` (`patch_invoice_status`, `get_invoice`).

1. **`draft` is refused for an invoice that has been sent** — `sent_at` is set — whoever asks: 409, **"{number} has been sent, so it can't go back to Draft. To change it, use Credit and re-issue."** The existing refusal for an invoice with payments stays as it is and comes first. A draft that was never sent is as today.
2. **Every status change through this route writes an event on the invoice:** `{type: "status", at, from, to, by}` — `by` from `services.archive_purge.by_stamp`. If the route can tell Lucy or the connector from the screen, add it as `via`; if it cannot, say so in the report and do not change their code to make it so.
3. **An invoice that was ever sent is never rebuilt on open:** the recalculation in `get_invoice` also requires `sent_at` to be empty. (Belt and braces for rows that are already a draft with a sent date.)

## Part 2 — A draft takes each variation once, and an untick stays

**Where:** `services/invoice_lines.py` (`schedule_plan`, `lines_for_kind`, `client_document`'s `covers.open_variations`), `routes/invoices.py` (`get_invoice`, `update_invoice`).

1. **One invoice at a time.** A variation whose line (`source_line_id` `variation:<id>`) is on **another** invoice of the same quote that is not archived or credited — sent **or draft** — is not put onto this draft and is not offered in its "Approved variations" list. Only which variations this draft takes changes: **every sum `schedule_plan` returns (`still_to_invoice`, `open_variations_total`, `base_to_invoice`, the milestone amounts) is worked out exactly as today.**
2. **An untick stays.** A variation unticked on a draft does not come back when the draft is opened again; it stays in the list, unticked, and can be ticked again. A variation approved later still arrives pre-ticked. How it is remembered is yours — one way: on each save of a draft milestone / balance invoice, keep the ids of the open variations that have no line in the saved lines, and leave those out of the rebuild — say which in the report.
3. **The rebuild still does its job** for a never-sent draft: the milestone or balance line follows the schedule, and variations it carries follow their amounts.
4. **At send** (`send_invoice_email` on a first send, and `Mark as › Sent`): if a variation line on this invoice is already on another raised invoice of the quote → 409, **"Variation “{title}” is already on {number}. Remove it from this invoice first."**

## Part 3 — The editor's pill

**Where:** `components/invoice/v2/invModel.ts` (`displayStatus`).

A stored Draft reads "Draft" in the editor even when the invoice carries an old sent date — the same answer the list gives.

## Part 4 — An invoice pointing at a job that no longer exists (B-080, records from before Fix Round K)

**Where:** `routes/invoices.py` (`get_invoice`), using `services.quote_unaccept.invoices_to_relink` or the rule in `routes/projects.py` `_relink_quote_invoices`.

When an invoice is opened and its `project_id` names a job that does not exist: it takes its quote's live job when there is one, otherwise the link is cleared. Only that invoice, only then. Nothing is swept.

## Checks

**In-process, TS_ business** — an accepted TS_ quote with a payment schedule and a job:
- a sent TS_ invoice → status `draft` → 409 with the sentence, through the route and through `set_invoice_status`; its status, lines and total are untouched; a never-sent draft → `archived` and back works as today; an invoice with a payment → the existing sentence;
- sent → archived → restored: two status events with from, to and by;
- a TS_ invoice written as a draft **with** a sent date and a variation approved since → opening it changes nothing: same lines, same total;
- invoice 1 sent; variation A approved after it; draft 2 (next milestone) → carries A; draft 3 made while 2 exists → does **not** carry A and does not list it; archive draft 2 → open draft 3 → A arrives;
- on draft 2: save without A's line → open again → A is not back, and is still listed, unticked; add it again → it stays; variation B approved later → opening draft 2 adds B, A as it was left;
- `still_to_invoice`, `invoiced_total`, `base_to_invoice` and the milestone amounts for that quote are the same before and after this round at each step above;
- send draft 3 after hand-adding A's line while sent invoice 2 carries A → 409 with the sentence; without the line → sends;
- an invoice whose `project_id` names a deleted TS_ job, quote with a live job → opening it re-points it; quote with no job → cleared; an invoice with a live job → untouched;
- another business's invoice → 404 on every route.

**On screen,** testing agent, a TS_ admin, 1440 then 1024:
- the Invoices list's side panel: Mark as › Draft on a sent TS_ invoice → the sentence in the panel's error line, the invoice still Sent; on a never-sent draft the list is as today;
- the invoice editor on a draft with two approved variations: untick one, reload the page → still unticked, the total unchanged by the reload; tick it → back;
- two drafts on one quote: the variation shows on the first only;
- a TS_ draft with an old sent date: the editor's pill says Draft;
- Lucy asked to "set {the sent TS_ invoice} back to draft" → she says the app's sentence and changes nothing;
- nothing runs off sideways.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/b090-sent-invoice-report.md`. What's new **Draft** (never publish) — one card in the current draft, title "A sent invoice stays sent": "Once an invoice has been sent it can't be set back to Draft — by you, by Lucy or by your Claude. To change one, use Credit and re-issue. A variation you untick on a draft invoice now stays off it, and an approved variation is never put on two invoices." Save to GitHub and Publish are Josh's clicks.
