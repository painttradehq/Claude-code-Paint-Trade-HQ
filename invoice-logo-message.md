# The invoice never shows the logo — only the business name — SENT to Emergent 7 Dec 10:45 UTC on Josh's "send"

Josh, 7 Dec: "I think the invoice isn't loading the logo, it's just the business name."

## What the code shows (app repo `3bb3f49`, read-only)

- **The logo reaches the invoice.** The invoice's client document carries `business_profile.logo_url` (`services/invoice_lines.py`, `client_document`) — the same saved logo the quote uses.
- **Nothing draws it.** The invoice's header prints the business name and the ABN / address / phone / email, and has no image:
  - on screen — `components/invoice/v2/InvoiceDoc.tsx`, the header. This one component is the builder's Client view **and** the client's online invoice.
  - the PDF — `services/pdf.py`, `render_invoice_pdf`, `head`.
  - the credit note PDF — `services/pdf.py`, `render_credit_note_pdf`, `head` (same family, same gap).
- **The online invoice's top bar** (`app/invoice/[token].tsx`) always draws a plain purple square beside the business name. The online quote's top bar (`app/quote/[token].tsx`) draws the logo when there is one and the square only when there is none.
- **The quote does it right**, and is the pattern to copy: on screen `components/estimate/v2/ClientDoc.tsx` (the logo above the name, at most 160 × 56, not shown while its address ends `/pending`); the PDF `services/pdf.py` `_hero` with `.hdr .logo` (at most 140 × 44). The invoice PDF already passes through `inline_blob_urls_sync`, which is what turns the logo's address into the picture for a PDF.
- Not looked at on Josh's account (his rule). This is true for every business: an invoice cannot show a logo today, whatever is saved.

No prototype: nothing new is designed — the invoice gets the logo the quote already shows, in the same place and at the same size.

## Choices made in this draft

1. **Same place and size as the quote** — above the business name, top left.
2. **The credit note PDF is included** — it is the invoice's twin and has the same gap.
3. **Emails are not touched** — neither the quote email nor the invoice email carries a logo today.

---

## The message for Emergent

# The invoice never shows the logo — draw it as the quote does

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat, on Josh's word. A small fix of its own, one commit, one report at the end. No file is coming with it. It is not an answer to any open point of yours or to your "next action items"; change nothing for those.

Josh: "The invoice isn't loading the logo, it's just the business name."

**The cause:** the invoice's client document already carries `business_profile.logo_url`, but no invoice header draws it. The quote's does. This makes the invoice match the quote.

**Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten. No email changes. The quote is not touched.**

## The fix

1. **The invoice on screen** — `components/invoice/v2/InvoiceDoc.tsx`, the header: the logo above the business name, by the same rule as `components/estimate/v2/ClientDoc.tsx` — shown when `logo_url` is set and does not end `/pending`; at most 160 × 56, `objectFit: contain`, block, 8 px under it. This covers the builder's Client view and the client's online invoice.
2. **The online invoice's top bar** — `app/invoice/[token].tsx`: the logo when there is one (height 36, as `app/quote/[token].tsx`), with the same `/pending` test; the purple square only when there is none.
3. **The invoice PDF** — `services/pdf.py`, `render_invoice_pdf`, `head`: the logo above the `<h1>`, as `_hero` does for the quote; `INVOICE_CSS` gets the quote's logo rule (at most 140 × 44, block, 8 px under). `inline_blob_urls_sync` already runs on this PDF. A logo still being moved (`/api/blobs/pending`) draws nothing — no broken picture.
4. **The credit note PDF** — `render_credit_note_pdf`, `head`: the same. Check that the business profile each of its three callers hands over carries `logo_url`; if one does not, say which in the report and pass it.
5. **Nothing else moves:** the header's words, the INVOICE block on the right, the section order from Invoice setup, the numbers.

## Checks

**In-process, TS_ business:**
- a TS_ business with a logo saved → the invoice's client document carries `logo_url`; the invoice PDF's page holds the picture; the credit note PDF likewise;
- a TS_ business with no logo → both PDFs as before, no picture, no empty gap;
- a logo address ending `/pending` → no picture and no error;
- the public invoice route for the TS_ invoice returns `business_profile.logo_url`; another business's invoice → 404.

**On screen,** testing agent, a TS_ admin, 1440 then 1024, and the online invoice at phone width:
- the invoice builder's Client view: the logo above the business name;
- the client's online invoice: the logo in the top bar and in the document; a paid and an overdue invoice keep their banner above the header;
- a wide logo and a tall logo each stay inside 160 × 56 and do not push the INVOICE block;
- a TS_ business with no logo: the square in the top bar and the name alone, as today;
- "Download PDF" from the builder and from the online invoice: the logo in the PDF;
- the TS_ quote's Client view, online page and PDF are the same as before;
- nothing runs off sideways.

## Rules

This fix only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/invoice-logo-report.md`. What's new **Draft** (never publish) — one card in the current draft, title "Your logo on invoices": "Your business logo now shows on invoices — on screen, on the client's online invoice and on the PDF — the same as on quotes. Credit notes too." Save to GitHub and Publish are Josh's clicks.
