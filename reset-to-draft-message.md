# Reset to draft: an accepted quote goes back to Draft, from the list and the editor · the client accepts again only when the money changed — SENT to Emergent 4 Dec 10:39 UTC on Josh's "send"

Josh, 3 Dec: "the accepted quote needs to be able to change and add to an extent … I'm not talking about variation." · "let's have the ability to set the accepted quote back to draft (reset to draft). By that there is a pop up asking are you sure you want to reset this quote to draft. That's all." · "after setting the accepted quote to draft and then revise it, in order to proceed it needs to be sent out for approval again."
Josh, 4 Dec: "changed my mind about the approval of the client. The client's approval is only needed if the money has changed." · "Reset to draft is good, and put it in the estimate list page in the right side bar where you can mark accepted and declined or archiving it." · On a reset after an invoice has been sent or paid: "yes it's allowed, as there is already a record of the related invoice being paid, so it's fine."

## What the code shows (app repo `153fc65`, read-only)

- **It exists today as "Revise this quote"** (Round 101): the editor's ⋯ menu on an accepted quote opens a panel on the right (`RevisePanel.tsx`), filled from `GET /estimates/{id}/revise-check`; "Revise quote" calls `POST /estimates/{id}/revise` (`services/quote_revise.py`). The quote goes back to Draft, revision +1, marked Revised; the acceptance moves to `previous_acceptances`; the acceptance fields and the frozen payment schedule are cleared; the unsent, unpaid deposit draft is archived; the job stays.
- **It refuses when an invoice on the quote or its job has been sent or paid** (`revise_check`, `blocking_invoice`).
- **The estimates list's side panel** (`app/admin/estimates.tsx`): "Mark as" lists Draft, Sent, Accepted, Declined, On hold, Archived. "Draft" on an accepted quote with a job is refused and points to Revise (`services/quote_guard.py`, `status_change_block`).
- **Back to Accepted today:** the client accepts the sent quote from the link, or an admin marks it Accepted by hand — always allowed, and it stamps a new acceptance (`routes/estimates.py`, the status route; `on_reaccept`).
- **While a quote is being revised:** the client's link says "This quote is being updated — a new version is on its way."; an invoice cannot be raised on it ("…is being revised — invoice it once … has accepted it again").
- **A measure of the client's money exists** (`services/quote_guard.py`, `money_signature`): every line's quantity, rate and total, the optional flags, the discount, the tax, the payment plan.
- **Invoicing copes with a changed total** (`services/invoice_lines.py`, `schedule_plan`): stage amounts follow the quote's total, stages already invoiced are skipped, and the last stage takes what is left after everything already invoiced. A deposit draft is raised on acceptance only when the quote has no invoice.

## Prototype

`reset-to-draft.html` — two screens (from the estimates list; from the quote editor), each with "a deposit invoice, paid" and "only the unsent deposit draft". Checks: `tools/test_reset_to_draft.js` — 105 of 105 at 1440, 1024 and inside the locked-down viewer.

## Choices made in this draft

1. **"Money"** is the app's existing measure — prices, quantities, discount, GST and the payment plan — not the total alone. (Put to Josh on 4 Dec; he did not ask for the total only.)
2. **Money unchanged → the earlier acceptance is restored** — its date, name and signature — not stamped fresh.
3. **A total below what is already invoiced cannot go back to Accepted or be sent** until the difference is credited or the total is brought back up.
4. **The pop-up replaces the right-hand Revise panel** in the editor too, so there is one way to ask.
5. **"Back to accepted"** is added to the editor's ⋯ menu while a quote is being revised.
6. **Lucy's words and tools are not touched;** her revise uses the same function and so follows the new rule.

---

## The message for Emergent

# Reset to draft: an accepted quote goes back to Draft, from the list and the editor · the client accepts again only when the money changed

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat, on Josh's word. One round, three commits in this order, one report at the end. Josh uploads `reset-to-draft.html` with this message — save it as `memory/specs/admin/reset-to-draft.html` and build the screens as it shows. **If the file is not with you yet, wait for it.** This is not an answer to the open points in your earlier reports or to your "next action items"; change nothing for those.

Josh: "Let's have the ability to set the accepted quote back to draft (reset to draft), with a pop-up asking are you sure." · "Put it in the estimate list page in the right side bar where you can mark accepted and declined." · "The client's approval is only needed if the money has changed." · On a reset after an invoice is sent or paid: "yes it's allowed."

**This builds on Round 101's "Revise this quote"** — the same two routes and the same function. Three things change: it is called Reset to draft and is also in the estimates list's side panel; it is no longer refused when an invoice has been sent or paid; and the way back to Accepted depends on whether the client's money changed.

**Nothing under `app/employee/*` or `components/crew/*`. Lucy's and the connector's tools and words are not touched. No stored row is rewritten.**

## Part 1 — The reset

**Where:** `services/quote_revise.py` (`revise_check`, `revise`), `routes/estimates_v2.py` (the two routes keep their addresses), `services/quote_guard.py` (wording).

1. **No refusal for invoices.** `revise-check` answers `can: true` for any accepted quote; `blocking_invoice` goes. It adds the invoices already sent or paid on the quote or its job — by the same test `_raised_invoice` uses today — as a count and a total, for the pop-up. **The reset never touches an invoice that has been sent or paid.** The unsent, unpaid deposit draft is archived as today.
2. **The reset keeps two more things** on the quote, beside what it keeps today: the quote's money measure as it was accepted (`money_signature` of the quote before the reset) and its frozen payment schedule.
3. **Everything else is as today:** Draft, revision +1, marked Revised, the acceptance on `previous_acceptances`, the event, the job untouched, the client's link saying the quote is being updated, no new invoice on the quote while it is being revised.
4. **Wording:** every sentence that says "Revise this quote" says "Reset to draft" (`status_change_block` and any other — list them in the report).

## Part 2 — Back to Accepted: by hand only when the money is unchanged

**Where:** `routes/estimates.py` (the status route), `routes/estimate_send.py` (the send), `services/quote_revise.py`.

For a quote that is being revised:

1. **Money unchanged** — its money measure equals the kept one: "Mark as › Accepted" puts it back to Accepted and **restores the earlier acceptance** — the accepted date, the signer's name, the signature, the signer's address, the accepted options and the kept payment schedule. The entry the reset added to `previous_acceptances` comes back off: that acceptance is current again. The revision number stays as bumped. Then everything a second acceptance does today: `on_reaccept` (the job's figures, the paint rows), the accepted-quote PDF filed, a deposit draft only when the quote has no invoice.
2. **Money changed:** "Mark as › Accepted" is refused, 409: **"{number}'s price has changed since {client's first name} accepted it, so {first name} needs to accept it again — send it with Review & send."** The client's own acceptance from the link is exactly as today.
3. **A total below what is already invoiced.** While the quote's total is less than the total of its invoices already sent or paid (as `schedule_plan` counts them), neither way back is open — the send and "Mark as › Accepted" are both refused, 409: **"{number} has {invoiced} invoiced already — more than its new total of {total}. Credit the difference on {invoice numbers} first, or bring the total back up."**
4. **Sending** a revised quote whose money is unchanged is still allowed; the client then accepts again, as today.
5. **A quote reset before this round** has no kept measure: compare its total with the total the reset kept; restore the acceptance from its last `previous_acceptances` entry; freeze the schedule fresh.
6. **Invoicing afterwards is not changed** — check only: stage amounts follow the new total, stages already invoiced are skipped, the last stage takes what is left.

## Part 3 — The screens

**Where:** `app/admin/estimates.tsx`, `components/estimate/v2/Builder.tsx`, `components/estimate/v2/RevisePanel.tsx` (removed), the app's `ConfirmModal`.

1. **Estimates list › side panel › Mark as.** On an accepted quote the first choice reads **"Reset to draft"** in place of "Draft", and opens the pop-up. On every other status the list is as today. A refusal of "Accepted" (Part 2) shows in the side panel's own error line, as other refusals do.
2. **The editor's ⋯ menu.** "Revise this quote" becomes **"Reset to draft"** and opens the same pop-up. While the quote is being revised the menu has **"Back to accepted"** — it saves, then asks the status route; a refusal shows the way the editor shows refusals today.
3. **The pop-up** — the app's own confirm (`inline` inside the side panel, so it sits above it), filled from `revise-check`:
   - title: "Reset {number} to draft?"
   - "{signer or client} accepted this quote on {date}. It goes back to Draft so you can change it."
   - "If the price stays the same, mark it Accepted again yourself — {first name}'s acceptance stands."
   - "If the price changes, {first name} accepts it again after you send it."
   - with a job: "The job **{job name}** stays as it is."
   - with invoices sent or paid: "{n} invoice already sent ({total}) stays as it is." / "{n} invoices already sent ({total}) stay as they are."
   - with an unsent deposit draft: "The unsent deposit invoice **{number}** is archived. A new one is raised when the quote is accepted again."
   - buttons: "Keep it accepted" · "Reset to draft". Escape is "Keep it accepted".
4. **`RevisePanel.tsx` goes** — the pop-up replaces it.
5. **After:** "{number} is back in Draft — marked Revised" (as today). After "Accepted" with the money unchanged: "{number} is Accepted again — {first name}'s acceptance of {date} stands".

## Checks

**In-process, TS_ business:**
- an accepted TS_ quote with a job and a **paid** deposit invoice → `revise-check` can, with 1 invoice and its total; the reset → Draft, revision 2; the invoice byte for byte the same; the kept measure and schedule on the quote;
- unchanged → status `accepted` → Accepted; `accepted_at`, signer, signature and the schedule equal the ones before the reset; `previous_acceptances` as before the reset; no second deposit invoice;
- a line's rate changed, then status `accepted` → 409 with the sentence; the same with only the payment plan changed, and with the total unchanged but two lines' prices swapped;
- a note, a colour, a line's wording changed and the money the same → status `accepted` works;
- money changed → send → the client accepts from the link → a new acceptance; the job's figures follow; the paid invoice untouched; the next invoice from the quote takes the new total less what is invoiced;
- total cut below the invoiced total → the send and status `accepted` are both refused with the sentence; raised back → both work;
- an accepted TS_ quote with only the unsent deposit draft → the reset archives it; accepted again → one new draft;
- a quote with `revising` in the old shape → the fallback in Part 2 point 5;
- another business's quote → 404 on every route.

**On screen,** testing agent, a TS_ admin, 1440 then 1024:
- the list's side panel: Mark as starts with "Reset to draft" on an accepted quote and "Draft" otherwise; the pop-up's lines for a paid invoice and for an unsent deposit draft; "Keep it accepted" and Escape change nothing; the reset → Draft with the Revised mark;
- "Mark as › Accepted" with the money unchanged → Accepted again and the toast; with a price changed → the error line; with the total below the invoiced → its error line;
- the editor: the ⋯ menu's "Reset to draft" and the same pop-up; "Back to accepted" while revising, both outcomes; Review & send still sends; no right-hand Revise panel anywhere;
- the client's link for the TS_ quote: "being updated" while Draft, the quote after the send, accepted after;
- a TS_ crew member at phone width, check only: the job's screen, scope and tick-off are the same while the quote is in Draft — if not, stop and report; do not change the crew app;
- nothing runs off sideways.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/reset-to-draft-report.md`. What's new **Draft** (never publish) — one card in the current draft, title "Reset to draft": "An accepted quote can go back to Draft — from the estimates list (Mark as › Reset to draft) or the quote's ⋯ menu — even after an invoice has been sent or paid. If the price stays the same, mark it Accepted again yourself. If the price changes, the client accepts it again." Save to GitHub and Publish are Josh's clicks.
