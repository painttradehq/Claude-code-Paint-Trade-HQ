# Round 3b — a line credit matches what the invoice charged (B-149); an SMS template needs a message (B-150) — DRAFT, not sent (waits for Josh's "send")

Both came out of round 3's report (12 Dec). Checked in the code here at `2e09504` (read-only; nothing run on his account). Next bug number after these: B-151.

- **B-149 — confirmed.** `create_credit_note` (`routes/invoices.py`), line credit: `incl = ex × (1 + rate/100)` for any line that carries GST. On an invoice whose prices already include GST that adds GST a second time — a $110.00 line credits $121.00. The same lines ignore the invoice's discount, so on a discounted invoice a line credit gives back more than the client was charged for that line. In the code since the credit notes were built; not caused by rounds 1–3.
- **B-150 — as Emergent reports it:** the SMS template editor saves an empty message and says "Template saved"; the server has no rule for SMS templates. Not seen here on screen.

---

## The message for Emergent

# Round 3b — a line credit matches what the invoice charged (B-149); an SMS template needs a message (B-150)

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. Two small parts, one commit each, added to round 3's report. No prototype. It is not an answer to any other open point of yours or to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten. No backfill. Do not run the whole suite.** Restart the preview's front end before any on-screen check.

## Part 1 — B-149: a line credit is what the invoice charged for that line

**The fault:** in `create_credit_note` a line credit is `quantity × rate × (1 + GST rate)` for a line that carries GST. On an invoice whose prices include GST that is one-tenth too much, and on any invoice with a discount it ignores the discount.

**Show it first (TS_):** a GST-inside invoice with a $110.00 line → credit that line → the credit note reads $121.00. And a GST-on-top invoice with a 10% discount and a $100.00 line → the credit reads $110.00 where the invoice charged $99.00 for it.

**The rule:**
1. **A line credit gives back exactly what the invoice charged for that line (or for the quantity credited):** the line's amount, less its share of the invoice's discount, with GST the way that invoice applies it — added on top, already inside, or none.
2. **Its GST** is the GST inside that amount (round 3's rule, unchanged).
3. Crediting every line of an invoice adds up to the invoice's total, to the cent (a last-cent difference goes on the last line).
4. An invoice with GST on top and no discount: exactly as today. An amount credit: unchanged. A credit note already made is not rewritten.

**Checks — in-process, TS_ business, dry-run server:** the two "show it first" cases; a GST-off invoice; a part quantity; a line with no GST on an invoice that has GST; every line credited = the invoice total, in all three GST modes with and without a discount; the existing invoice and credit-note tests pass. **On screen,** testing agent, 1440 then 1024: the credit pop-up's preview and "Balance after credit" for the two cases.

## Part 2 — B-150: an SMS template needs a message

**The fault:** the SMS template editor saves an empty body and says "Template saved".

**The rule:** saving an SMS template with an empty message is refused with "Add a message." under the box, as the email editor does since round 3; an empty name, "Add a name." The server refuses an empty SMS body too, so the connector cannot save one either. Templates already saved are not touched.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Add to `memory/reports/round-3-leftovers-report.md`. No new What's new card — add one line to the "More fixes from the full test" Draft card: "Crediting a line now gives back exactly what the invoice charged for it." Draft only. Save to GitHub and Publish are Josh's clicks.
