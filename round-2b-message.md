# Round 2b — the 666 test sign-up rows deleted, and the Invoices list counts credit notes (B-143) — DRAFT, not sent (waits for Josh's "send")

Round 2 finished 12 Dec 01:07 UTC. Its Part 2 stopped before deleting, as the brief's rule 3 told it to: 667 rows matched, and one of them — "Demo Lifecycle Painting Co", 14 October — is not a "TS_" row and its business still exists. Nothing was deleted. Emergent asks for Josh's word: delete the 666 "TS_" rows and leave the Demo row, delete all 667, or leave everything.

**This chat's suggestion:** delete the 666, leave the Demo row. They are in Emergent's own database, not the live app's.

**B-143 — found in round 2, confirmed in the code here (`78e24d0`, read-only):** `app/admin/invoices.tsx` works out each row's balance as total less payments and leaves credit notes out, so an invoice with a $50.00 credit reads $50.00 too much on the list and in the list's Outstanding sum. The invoice itself and the client's page are right, and the server already sends the right balance with each row. In the code since September.

---

## The message for Emergent

# Round 2b — delete the 666 test sign-up rows; the Invoices list counts credit notes (B-143)

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. Two small parts, one commit each, added to round 2's report. No prototype. It is not an answer to any other open point of yours or to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`. No backfill. Do not run the whole suite.**

## Part 1 — The sign-up rows: delete the 666, leave the Demo row

1. Delete the rows in `signup_leads` whose **business name starts "TS_"** — the 666 you listed ("TS_ SEC001 a", "TS_ SEC001 b", "TS_ QA PreLaunch Co"). Match on the name only.
2. **"Demo Lifecycle Painting Co" (14 October) is not touched**, nor its business, nor "Demo Crew One".
3. Show the count before, the count deleted, how many rows the collection holds after, and that no "TS_" row is left.

## Part 2 — B-143: the Invoices list takes credit notes off the balance

**The fault:** `app/admin/invoices.tsx` has `balance = total − amount paid`. A credit note is left out, so the row and the Outstanding sums read too much. The server already sends `balance` with each row, credits taken off.

**Show it first (TS_):** an invoice of $378.80 with $100.00 paid and a $50.00 credit → the row reads $278.80; the invoice and the client's page read $228.80.

**The rule:** every balance on the Invoices page — the row, the page's "outstanding across" line, the Outstanding tile and the other tiles that sum balances, the drawer — is the invoice's balance with its credit notes taken off, the same figure the invoice itself shows. An invoice with no credit reads exactly as today. Nothing else on the page changes.

**Checks:** in-process — the list's answer for that invoice carries 228.80; on screen, testing agent, 1440 then 1024 — the row, the sub-line and the tile before and after the credit; an invoice with no credit unchanged.

## Also — no change wanted

**An overpayment kept as a client credit stays stamped "off the job"**, as you built it: the client is not billed their own overpayment again.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Add to `memory/reports/credit-note-and-cleanup-report.md`. No new What's new card — add one line to the "A credit note now lowers what the client pays" Draft card if it helps: "The Invoices list now shows the balance after a credit." Draft only. Save to GitHub and Publish are Josh's clicks.
