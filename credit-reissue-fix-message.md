# Credit and re-issue — the new invoice comes out locked (B-156 – B-158) — SENT 16 Dec 08:49 UTC (Josh: "send it")

Josh, 16 Dec: **"credit and reissuing ability in the invoice doesnt work please check"**. Checked from the code at `af81b09` (GitHub `main`, round 10 in; the invoice code is the same on the preview); his account not read. Bug numbers: the next free is B-156 (B-144 – B-151 were used on 12 Dec; the connector bugs of 16 Dec are B-152 – B-155).

- **B-156 — the re-issued invoice cannot be changed, so "credit and re-issue" never lets you change what is billed. Confirmed.** `POST /invoices/{id}/credit-reissue` (`backend/routes/invoices.py` ~330) closes the old invoice with a credit note and makes the new one with **the old invoice's payments copied onto it** (`"payments": old.get("payments")`) and status `partial`. An invoice with any payment is locked — on the page (`frontend/components/invoice/v2/invModel.ts` `locked = payments.length > 0`) and on the server (`update_invoice` ~769 refuses a change to lines, discount, tax, kind or stage with "A payment has been recorded, so the amounts are locked. Credit this invoice and raise a new one."). So the new invoice opens with the same lock bar and the same "Credit and re-issue" button — pressing it again makes another credit note and another locked invoice. The pop-up promised "a new draft … with the same lines and the payment carried across".
- **Also in the same route:** the new invoice is sent to Xero / MYOB at once (`status != "draft"` → `enqueue_push`), though the comment beside it says it should go across "once it is sent" — with the invoice made editable, an early copy in the accounts would go out of date.
- **B-157 — when the server refuses, the pop-up does nothing. Confirmed.** `CreditDialog` (`InvDialogs.tsx` ~82) has `try { … } finally { setBusy(false) }` with no `catch`: a 409 ("is paid. Credit a line or an amount instead.", or no payment) leaves the button sitting there with no message.
- **B-158 — "Credit a line or amount…" is offered on a Draft, which can't be credited. Confirmed.** The ⋯ list shows it on every invoice (`InvoiceBuilder.tsx` ~187); the server refuses a draft, credited or archived invoice ("… is draft — send it before crediting.").
- **Works as written, not changed:** "Credit and re-issue" shows only once a payment is recorded and the invoice is not paid; a sent invoice with no payment can simply be edited and sent again; a paid invoice is credited by line or amount (the credit becomes a client credit).

---

## The message for Emergent

# Credit and re-issue — B-156 to B-158

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word: "credit and reissuing in the invoice doesn't work". Checked here in the code; three faults. **One commit per part, three parts.** It is not an answer to any other open point of yours or to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten — no backfill (invoices already re-issued stay as they are). Do not run the whole suite.** Restart the preview's front end before any on-screen check. Bug numbers: B-156 – B-158 (the connector round you just built used B-144 – B-147 by mistake — those numbers were already round 3's; this chat now calls them B-152 – B-155; nothing to change in your commits).

## Part 1 — B-156: the re-issued invoice can be changed until it is sent

Today `POST /invoices/{id}/credit-reissue` (`backend/routes/invoices.py`) copies the old invoice's payments onto the new one; any invoice with a payment is locked (`invModel.ts` `locked`, and `update_invoice`'s check on lines / discount / tax / kind / stage), so the new invoice opens locked, with the same "Credit and re-issue" button — a loop.
1. Each payment copied across is marked as carried: `carried_from` (the old invoice's number) and `carried_from_id`. Nothing else about the payment changes; the old invoice is credited and its payments removed, as today.
2. **The lock rule, on the server and on the page:** an invoice's amounts lock when it has a payment recorded **on it** (one without `carried_from`), **or** once it has been **sent** while carrying money. A re-issued invoice that has not been sent is **not locked**: lines, discount and tax can be changed, autosave works, and there is no lock bar and no "Credit and re-issue" on it. Once it is sent, it locks as any invoice with a payment does today.
3. **The money already paid stays counted:** the re-issued invoice keeps today's status (`partial`, or `paid` when the carried money covers it) so Owed, Paid and the job's figures stay as they were before the re-issue.
4. **It can't be sent for less than what was paid:** while its total is below the carried money, the page's send checklist shows a red line — "$300.00 is already paid (from INV-0041), more than this invoice's total. Raise the total, or send it and credit the difference." — and Send is refused by the server with the same sentence. Saving is not refused (so editing lines never trips mid-way).
5. **The ledger row of a carried payment** adds "· carried from INV-0041" to its second line. No banner.
6. **Accounts:** the re-issued invoice goes to Xero / MYOB **when it is sent** (the send route already pushes a first send), not at the re-issue — as the comment beside that code already says. The credit note for the old invoice goes across at the re-issue, as today.

## Part 2 — B-157: the Credit and re-issue pop-up says why when the server refuses

Today `CreditDialog` (`frontend/components/invoice/v2/InvDialogs.tsx`) has no `catch`; a refusal leaves the button with no message.
1. The server's sentence shows in the pop-up's foot, in red, as the "Credit a line or amount" pop-up already does; the button comes back.
2. The button is disabled while it works, as today.

## Part 3 — B-158: "Credit a line or amount…" only where it can be used

Today the ⋯ list (`InvoiceBuilder.tsx`) offers it on every invoice; the server refuses a draft, credited, archived or cancelled invoice.
1. The item shows only on an invoice that can be credited — sent (any status from sent on) and not credited, archived or cancelled. On a draft it is not in the list.
2. The server's rule is unchanged.

## Checks

**In-process, through the dry-run server, TS_ only** — new tests next to `tests/test_r12_money.py`:
- A sent TS_ invoice of $1,000 with a $300 payment → `credit-reissue` → the old invoice `credited` with no payments and its credit note; the new invoice carries the $300 marked `carried_from`, status `partial`, balance $700; **a change to its lines saves (200)** and its total and balance move; nothing pushed to accounts for the new invoice at the re-issue.
- Its total brought below $300 → saving works; **sending is refused** with the sentence; raised again → sends; **after sending, a change to its lines is refused** (409, today's sentence).
- A payment recorded on the new invoice before sending → it locks at once.
- `credit-reissue` on a paid invoice → 409, today's sentence (unchanged); on an invoice with no payment → 409 (unchanged).
- `credit-notes` on a draft → refused (unchanged).
- The existing `test_r12_money.py`, `test_b090_sent_invoice.py` and the invoice / credit tests that touch these routes still pass.

**On screen — testing agent, the TS_ business, the front end restarted,** at 1440 and 390:
- the sent, part-paid TS_ invoice → lock bar → Credit and re-issue → confirm → the new invoice opens **without the lock bar**; change a line's rate; the totals and balance move; "Saved"; the ledger row reads "… carried from INV-…";
- bring its total below the carried money → the red line in the send checklist; Send refused with the sentence; put it back → it sends; after sending, the lock bar is back;
- make the server refuse a re-issue (pay the old invoice in full in another tab first) → the pop-up shows the sentence;
- a draft invoice's ⋯ has no "Credit a line or amount…"; a sent one has it;
- **at 1440 nothing else on the invoice page moves.**

## What's new

Add one Draft card, "Credit and re-issue works end to end": "When you credit and re-issue an invoice that has a payment on it, the new invoice can now be changed before you send it — the payment comes across with it and it can't be sent for less than what's been paid." Draft only.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/credit-reissue-fix-report.md`, with pictures at 1440 and 390 of the new invoice before and after a change. Save to GitHub and Publish are Josh's clicks.
