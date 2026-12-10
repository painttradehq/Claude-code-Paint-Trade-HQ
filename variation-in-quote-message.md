# Approved variations show inside the accepted quote — SENT 10 Dec 22:12 UTC (Josh: "send"; both questions answered yes)

Josh, 10 Dec: "parking lots: after the estimates are accepted and later on we have created variation and if variation has been accepted it needs to come into the accepted estimate in the correct places with a tag that this was a variation. currently only showing inside the project details page." Later: "did you send the fix so the approved variation would show up in the estimates?" — "I think we might need a prototype for that." Shown `variation-in-quote.html`; **"send"**. Asked the two open questions: the client's copy shows the block — **yes**; the Estimates list shows the "+ variations" line — **yes**.

## What the code shows (app repo `ab6dcd0`, read-only)

- A variation lives on the job: `project.variations[]` — `title`, `description`, `price`, the GST stamp (`gst_mode`, `gst_rate`, `total`), `timeframe`, `area` (one of the quote's area names, or empty), `lines`, `status` (draft → sent → approved | declined), `responded_by`, `responded_at`.
- The quote's screens hold nothing about variations: `Builder.tsx`, `QuoteDetails.tsx`, `ClientDoc.tsx`, the client's page and the quote PDF. Today they show on the job page, in Job money, on invoices and in the completion report.
- The app already has the one set of figures: `services/crm_stats.py` — `approved_variations_of`, `approved_variations`, `accepted_total`, `billable_total`; `services/variation_money.py` — `amount`, `price_text`.

## Choices made (all in the prototype)

1. Only approved variations show, only while the quote is Accepted.
2. Read, never stored — the quote the client accepted is untouched.
3. The accepted total never changes; the variations are added beside it, and "Total now" is the job's own figure.
4. A variation with no area sits under Whole job.
5. Nothing about a variation can be changed from the quote; a click opens it on the right with "Open on the job".

---

## The message for Emergent

# Approved variations show inside the accepted quote

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. One round, three parts, one commit each, one report at the end. It is not an answer to any open point of yours or to your "next action items"; change nothing for those.

Josh: "After the estimates are accepted and later on we have created a variation, and the variation has been accepted, it needs to come into the accepted estimate in the correct places with a tag that this was a variation. Currently it only shows inside the project details page."

**The prototype:** Josh has seen `variation-in-quote.html` in the admin chat and said send. It is not with you unless he uploads it — if it arrives, save it as `memory/specs/admin/variation-in-quote.html` and match it. The words below are complete without it. The prototype's black bar and its switches (Today / New, Client's copy) are the prototype's own — do not build them.

**Nothing under `app/employee/*` or `components/crew/*`. Not touched: the job page, Job money, invoices, the completion report, how a variation is made, sent, approved or priced (the existing variations' figures are not this round), Lucy's and the connector's tools. No stored row is rewritten. No backfill.**

## Rules for all three parts

1. **Only approved variations**, of the quote's live job — the same jobs `schedule_plan` reads (`estimate_id` is the quote, not archived). Draft, sent and declined variations never show.
2. **Only while the quote is Accepted.** A Draft, a sent quote, or one being revised after Reset to draft shows none; they are back when it is Accepted again.
3. **Read, never stored.** Nothing about a variation is written to the quote. Its lines, its totals, `money_signature` / `content_signature`, its payment schedule and its invoices are untouched, and the builder's save never carries a variation. With no approved variation, every screen looks exactly as it does today.
4. **One set of figures — the app's own.** A variation's amount is `variation_money.amount` (what the client pays); the sum is `crm_stats.approved_variations`; "Total now" is `crm_stats.billable_total` — the number Job money and the invoices already use. No second calculation.
5. **The accepted total never changes.**

## Part 1 — The quote, as the admin sees it (the builder)

1. **Under each area, after its lines: one row per approved variation whose `area` is that area's name** (trimmed, any case). The row is tinted (the accent background, a 3 px accent left edge) and carries:
   - a small tag **VARIATION**, then the variation's title;
   - beneath: "Approved by {responded_by, or 'the client'} · {date}", then " · {timeframe}" when it has one;
   - on the right, in the amount column: "+ {price}" — the variation's price as it was typed, on the same GST basis as the quote's line amounts;
   - beneath, when it has lines: each line in small muted text — name, quantity and unit, rate, amount — in the quote's own columns.
2. **A variation with no area, or whose area is not on the quote, sits under Whole job** (its area name in the sub-line when it has one). The Whole job section shows for it even when the quote has no whole-job line.
3. **The area's heading** keeps its total as now and adds beside it "+ {sum} variation" / "variations".
4. **The Quote total block:** the big figure stays the accepted total. Under the existing rows, when there is an approved variation:
   - the bold row reads **"Quote as accepted"** (it reads "Total" today);
   - then "Approved variations · {n}" with "+ {sum the client pays}", and on a quote with GST on top a small line under it "{sum of prices} + {GST label} {GST}";
   - then a tinted row **"Total now"** with `billable_total`.
   - The block's sub-title gains " · {n} approved variation(s) since".
5. **A click on a variation row opens it on the right** — a panel, not a pop-up: heading "Variation"; the tag Approved; the title; "{area, or Whole job} · approved by {name} on {date}" and the timeframe; the description; its lines; Price, GST, **The client pays**; and the sentence "A variation is made, sent and changed on the job. The quote shows it once the client has approved it; the quote the client accepted stays as it was." Foot: **Close**, and **Open on the job** (primary) which opens the job's page. Escape and ✕ close it. Nothing about a variation can be changed from the quote.
6. **A variation row is not a quote line:** it is not counted, checked by the readiness list, moved, duplicated, refreshed, taken into a duplicate of the quote or a template, and the Paint card does not read it.

## Part 2 — The client's copy: the online page and the PDF

1. On an Accepted quote with an approved variation, **after the document's totals**, a block headed **"Approved variations"** (the sum of the prices on the right, as the document's other headings carry theirs): a table — **Variation** (the title; its line names beneath, small), **Area** (the name, or "Whole job"), **Approved** (the date), **Amount** (the price).
2. Under it: "Variations {sum of prices}", "{GST label} {rate}% {GST}" on a quote with GST on top, "Quote as accepted {accepted total}", and a tinted row **"Total with variations"** with `billable_total`.
3. **The quote above the block is exactly as the client signed it.**
4. The same block, with the same figures, at the same place in the quote's PDF.
5. Not on a draft or a sent quote's page, and not in Review & Send's preview of a quote being sent.
6. The client's page is read on phones: at 390 px wide the block fits with nothing running off sideways, and the page still scrolls to its foot.
7. What the public answer carries for a variation: its title, its line names, its area, the approved date and its money — nothing else, and nothing of a variation that is not approved.

## Part 3 — The Estimates list

1. An Accepted quote with an approved variation shows, **under its total**, one small line: "+ {sum the client pays} in {n} approved variation" / "variations". The total above it stays the accepted figure.
2. The list's sorting, filters and its own sums are unchanged.
3. The figures come with the list in one read for all the quotes shown — never one read per row. Say in the report the list's server time before and after.

## Checks

**In-process, TS_ business:**
- an Accepted TS_ quote with a job holding five variations — approved on an area, approved with no area, sent, declined, draft: the quote's read returns the two approved ones, each under the right area; the three others nowhere;
- the stored quote is identical before and after a read and after a save from the builder (no variation key, the same totals, both signatures equal); its invoices' schedule is unchanged;
- "Total now" equals `billable_total` and the job's own figure, to the cent — on a quote with GST on top, with GST inside the rates, and with GST off;
- a variation stamped before the GST stamp existed reads the amount the job shows for it;
- Reset to draft → none; back to Accepted → there again; the job archived → none; a quote with no job → as today;
- the public answer of the Accepted quote carries the block with only the fields of Part 2 rule 7; a sent quote's carries none; the PDF's text has "Approved variations", each title and "Total with variations" with the same figures as the page;
- the Estimates list's answer carries the count and the sum for that quote and nothing for the others; the number of database reads for the list does not grow with the number of rows;
- another business's quote → 404; the existing quote, quote-guard, invoice and variation tests pass.

**On screen,** testing agent, a TS_ admin, 1440 then 1024:
- the Accepted TS_ quote: each variation row under its area with the VARIATION tag, the area heading's "+ … variation", the Quote total block's three new rows, the big figure still the accepted total;
- a click on a variation → the panel on the right with its figures; Open on the job → the job's page; Escape and ✕ close;
- change a note on the quote and let it save, reload → the same rows, the same totals;
- Reset to draft → no variation rows; Mark as › Accepted → they are back;
- an Accepted quote with no variations → exactly as today;
- the client's page of that quote at 1440 and at 390 × 664 (touch): the block after the totals, nothing off sideways, the page scrolls to its foot; the PDF downloaded and looked at;
- the Estimates list: the small line under that quote's total only;
- nothing runs off sideways at 1024.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/variation-in-quote-report.md`. What's new **Draft** (never publish) — one card in the current draft, title "Approved variations now show inside the accepted quote": "Once your client approves a variation, it appears in the accepted quote under its area, tagged Variation, with a Total now beside the accepted total. Your client's copy and the PDF list the approved variations after the quote they signed, and the Estimates list shows them under the quote's total. The accepted quote itself does not change." Save to GitHub and Publish are Josh's clicks.
