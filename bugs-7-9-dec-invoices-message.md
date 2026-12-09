# Bug list 7–9 Dec, round 1 of 2 — B-116, B-117, B-114: a stage is never billed twice; re-acceptance — Josh: "send" (09 Dec 22:42 UTC); QUEUED, goes when the paint faults round reports

Josh, 9 Dec, with `PTHQ-bugs-recent-7-9Dec.md`: "check these bugs, some of them might have been fixed, but take a look and test on the test account and if legitimate fix them."

## Checked against the code (app repo `e605728`) — none is already fixed

### B-116 — Progress payment 2 drafted twice; the connector can't fix the draft — LEGITIMATE
- **Why the stage was drafted again.** Three places decide "is this stage invoiced?" and all three only count an invoice whose `kind` is still `milestone`: `services/invoice_lines.py` `schedule_plan` (`invoiced_idx`, `next_open`), `routes/invoices.py` `_resolve_kind` (`used`), and the invoice's own schedule strip (`client_document`, `hit`).
- **Why INV-0016 stopped counting.** `components/invoice/v2/InvoiceBuilder.tsx`: adding a line (`addLine`) or changing a line's name, quantity or rate (`patchLine`) on a quote's invoice sets `kind: 'custom', milestone: null` — old B-091, still there. (The save drops empty values, so the stored `milestone` number very likely survives beside `kind: custom` — to be shown on the test business.)
- **Why the connector's change did not stick.** `update_invoice`'s schema advertises `lineItems`; on a current invoice that key is stored and ignored — the lines do not change and the call still answers OK. The real key is `lines` (a list). And on a never-sent stage or balance draft, the lines are rebuilt from the quote the next time it is read (`get_invoice`), unless the invoice is custom lines.
- **Not covered by the B-090 build** (that stopped sent invoices being rebuilt and variations landing on two invoices; it did not touch which stage an invoice counts as).

### B-117 — the connector cannot read an invoice's lines — LEGITIMATE (a missing feature)
`get_invoices` returns a fixed list of totals (`_INV_FIELDS`) and nothing else, for one invoice or many.

### B-114 (update) — back to Accepted
1. **The refusal is not shown — LEGITIMATE in the Quotes list.** `app/admin/estimates.tsx` puts the server's sentence in the drawer only (`drawerError`); Mark as from a row's menu with no drawer open shows nothing. In the quote's editor (`Builder.tsx` `backToAccepted`) it is shown as a toast.
2. **A new deposit draft — PARTLY.** Reset to draft archives the unsent deposit draft ("so a second acceptance starts clean"); back to Accepted then makes a new one with a new number (`deposit_draft_on_accept`: only when the quote has no live invoice). **With a sent or paid deposit the code makes none** — so a second deposit beside a paid one is not what the code does; the fault is the new number where the same draft could come back.
3. **`money.accepted_total` is the current total — LEGITIMATE.** `services/crm_stats.py` `accepted_total` = the quote's total as it stands, also while it is being revised.
4. **"Ideally, non-price changes go back to Accepted without the client" — already so.** `services/quote_revise.py` `back_to_accepted` compares the money (lines' quantity, rate, total, optional; discount; tax; plan percentages), not the words; product, colour, notes and photos pass, and the job takes the figures and the paint (`on_reaccept`). One gap, **kept out of this round for Josh's word:** paint charged on top is not in that comparison.

---

## The message for Emergent

# Bug list 7–9 Dec, round 1 of 2 — a stage is never billed twice (B-116, B-117), and going back to Accepted (B-114)

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. One round, four commits in this order, one report at the end. No prototype — nothing new is drawn. It is not an answer to any open point of yours or to your "next action items"; change nothing for those.

Josh: "Check these bugs — take a look and **test on the test account**, and if legitimate fix them." **So every part starts by showing the fault on the TS_ business, before any code changes. If one does not show, stop that part and say what you saw.**

**Nothing under `app/employee/*` or `components/crew/*`. Not touched: what a variation costs, the B-090 rules (a sent invoice is never rebuilt; a variation is on one invoice only), payments, credits, Lucy's words. No stored row is rewritten except where a part says so. No backfill.**

## Part 1 — B-116: a stage stays with its invoice, and is never billed twice

**The fault (Josh's live job):** a quote paid in four stages. A middle stage's invoice, already sent, had a line added in the builder; that turned it into "custom lines", the schedule stopped counting the stage as invoiced, and the app drafted the same stage again on a new invoice — sent as is, the client is billed that stage twice.

**Show it first (TS_):** an accepted TS_ quote with four stages; raise and send the stage-2 invoice; add a line to it in the builder. Report the stored `kind` and `milestone` of that invoice after the save. Then create the next invoice for the quote (the app's button and the connector's `create_invoice_from_quote`) → it comes out as stage 2 again.

**The rules:**
1. **An invoice covers a stage while it carries that stage's own line.** A stage's invoice whose lines are changed by hand — a line added, a line's name, quantity or rate changed — keeps its stage. It may be custom lines (so it is never rebuilt), but it still counts as that stage in all three readers: `schedule_plan` (`invoiced_idx`, `next_open`), `_resolve_kind` (`used`), and the schedule strip on the invoice (`client_document`).
2. **The stage's own line** is the one the stage made ("Deposit · …% of quote …" / "Progress payment · …% of quote …"). Mark it from now on (a `source_line_id` of its own, as variation lines have) so a renamed or re-priced line is still recognised.
3. **The stage is let go** when that line is deleted, or when he picks another kind in the invoice's kind control (Full amount, Remaining balance, Custom lines).
4. **Invoices already stored, recognised when read — no row rewritten:** a custom-lines invoice of the quote that still has its stored `milestone` number and still carries a line whose name starts "Deposit ·" or "Progress payment ·" counts as that stage. If your first step shows the stored `milestone` does not survive the change to custom lines, use instead: the earliest stage of the percentage in that line's name that no other invoice of the quote covers — and say so in the report.
5. **The next invoice never takes a stage another live invoice of the quote covers** — the app's create, the connector's `create_invoice_from_quote`, the kind control's "Payment schedule".
6. **A never-sent draft whose stage is on another raised invoice** (Josh's second draft): when opened it loses the stage's line and keeps its variation lines — the existing "only the variations are left" branch of `lines_for_kind` — and becomes custom lines with no stage. With no variation line to keep it is left as it is, and rule 7 stops it.
7. **Send and Mark as › Sent are refused** when the invoice's stage is already on another raised invoice: "{stage label} is already on {number}. Remove it from this invoice first." — beside the B-090 refusal for a variation, same place.
8. The amounts do not change: a stage's amount is still its percentage; whatever a changed stage invoice bills more or less still falls to the last stage through "still to invoice", as today.

## Part 2 — B-116 and B-117: the connector's invoice tools

**Show it first (TS_):** `update_invoice` with `lineItems` on a TS_ stage draft → answers OK, `get_invoices` shows the same total. `update_invoice` with `lines` (a list) on it → saved, and the next `get_invoices` shows the stage's figure again.

1. **`update_invoice` — `lines`.** The schema and the description name `lines` (a list of `{name, qty, unit, rate, gst, detail, kind}`), not `lineItems`.
2. **`lineItems` on an invoice that has lines is refused**, not swallowed: "This invoice's lines are `lines` — a list of {name, qty, unit, rate}. `lineItems` changes nothing here."
3. **`lines` on a never-sent stage or balance draft:** the invoice becomes custom lines and keeps them — it is not rebuilt on the next read. It keeps its stage only if the stage's own line is still among the lines sent (Part 1, rule 1).
4. **`get_invoices` with an `id` returns that one invoice in full** (B-117): its lines (`id`, `kind`, `name`, `detail`, `qty`, `unit`, `rate`, `gst`, the line's total, and what it is linked to — the stage, or the variation's id), its payments (date, amount, method, reference), its kind and stage. The list without an id stays as it is.
5. The tools are shared with Lucy; her words are not changed.

## Part 3 — B-114: going back to Accepted

**Show it first (TS_):** an accepted TS_ quote with its unsent deposit draft; Reset to draft; change the price; in **Quotes**, Mark as › Accepted from the row's menu with no drawer open → nothing is shown. Put the price back; Mark as › Accepted → a second deposit draft with a new number; `GET /estimates/{id}` while it was being revised at the changed price → `money.accepted_total` is the changed total.

1. **The refusal is shown.** In Quotes, a refused status change shows the server's sentence as the page's toast as well as in the drawer, and stays up long enough to read (6 seconds). The quote's editor already shows it — give its toast the same 6 seconds for a refusal.
2. **Back to Accepted brings the same deposit draft back.** When Mark as › Accepted restores the earlier acceptance and the quote has no live invoice, the deposit draft that Reset to draft archived (never sent, `archived_reason` "quote revised" or "quote moved back from accepted") is restored to Draft with its own number — no new invoice. With none to restore, as today. A client's fresh acceptance after a price change: as today.
3. **`accepted_total` is the accepted figure.** While a quote is being revised (`revising.total` is there), `accepted_total` is that figure — in the quote's money card (`money_for_estimate`), the job's money (`billable_total`, still to invoice) and `schedule_plan`. `invoiced_block` keeps comparing the invoiced amount with the **new** total. List every reader of `accepted_total` in the report with what it now gets.
4. Not changed: when back to Accepted is allowed (the money comparison), and what the job takes on re-acceptance.

## Checks

**In-process, TS_ business:**
- Part 1: after a line is added to the sent stage-2 invoice → `schedule_plan` has stage 2 in `invoiced_idx`, `next_open` is stage 3, the strip shows stage 2 invoiced; the next invoice from the app and from the connector is stage 3; deleting the stage's line, or picking Custom lines, frees the stage again; a stored custom invoice made the old way (before this round) is recognised by rule 4; a second never-sent stage-2 draft with two variation lines, opened → the two variation lines only, custom lines, total = the variations; the same draft with none → unchanged, and Send / Mark as › Sent → 409 with the sentence; "still to invoice" and the last stage's amount are the same before and after for the same invoices;
- the B-090 tests pass unchanged;
- Part 2: `lineItems` → refused with the sentence; `lines` → kept across two reads; `get_invoices {id}` → lines, payments, stage; another business's invoice → not found;
- Part 3: the refusal reaches the list's toast; back to Accepted restores the archived deposit draft (same id, same number, status draft) and makes no new one; with a sent deposit → none made, none restored; `accepted_total` while revising = the accepted figure in the three places, and the current total once accepted again; `invoiced_block` unchanged;
- the reset-to-draft tests pass, changed only where they assert the new deposit number — say which lines.

**On screen,** testing agent, a TS_ admin, 1440 then 1024:
- Invoices: add a line to a sent stage invoice → the kind row and the schedule strip still show that stage invoiced; create the next invoice → the next stage;
- a second draft of a taken stage: opened → its variation lines only; one with no variation → Send refused with the sentence;
- Quotes: Mark as › Accepted from a row's menu on a revised quote whose price changed → the sentence in the toast, readable; with the price back → "…is Accepted again", and Invoices shows one deposit draft, the old number.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/bugs-7-9-dec-invoices-report.md` — the "show it first" result of each part at the top. What's new **Draft** (never publish) — one card in the current draft, title "A stage is never billed twice": "An invoice for a payment stage keeps its stage when you add or change a line, so the next invoice moves on to the next stage. A draft for a stage that is already invoiced keeps only its variations, and cannot be sent as that stage again." Save to GitHub and Publish are Josh's clicks.
