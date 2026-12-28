# What's New card for the client view round + the builder's invoice on a phone — SENT 28 Dec 10:01 UTC on Josh's "now whats new cards are needed for this one. fix number 4"

---

## The message for Emergent

# Two small things after the client view round: its What's New card, and the builder's invoice on a phone

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. It is not an answer to your "next action items".
- **Nothing under `app/employee/*` or `components/crew/*`.** No backfill. Never git stash. Don't run the whole suite.
- Work on top of your commit `60cf8655` (Josh hasn't saved it to GitHub yet).

## Part 1 — the What's New draft card (do not publish)

Add this one Draft card to the current draft, word for word:

**Title:** Estimates and invoices
**Text:** A cleaner look for your clients — more space, "Scope of work", room notes under their lines, payment terms beside the totals, and the presentation on its own page.

Read the draft back before and after: the card count goes up by exactly one, and nothing else in the draft changes. Report the card's id and the count.

## Part 2 — the invoice in the builder's Client view on a phone

Today it runs off the right edge at 390, before and after your round, because the builder never tells `InvoiceDoc` it's on a phone. The client's own invoice page does (`app/invoice/[token].tsx` line 40, `narrow={narrow}`).

- In `components/invoice/v2/InvoiceBuilder.tsx` line 168: `<InvoiceDoc doc={doc} />` becomes **`<InvoiceDoc doc={doc} narrow={phone} />`**, using the builder's own `phone` (`usePhone()`, already in the component).
- Nothing else changes. `InvoiceDoc.tsx` stays as your round left it (sha256 `67f30510…9830b`).

**Checks** (restart the front end first; one dev server; TS_ only on the dry-run server):
- The builder's invoice Client view at **390**, unpaid with Pay online and paid: nothing past the edge.
- The same at **1440**: unchanged, pixel for pixel, against the picture from your round.

## Rules

- This only — nothing from your suggestion list.
- No notices or banners.
- No key, password or admin id in any reply.
- Add a short section to `memory/reports/client-view-round-report.md`.
- Commit only `InvoiceBuilder.tsx` and that report.
- Save to GitHub and Publish are Josh's clicks.
