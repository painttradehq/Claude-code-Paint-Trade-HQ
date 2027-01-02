# Signed quote PDF round (parking lot 7) — SENT 2 Jan 2027 ~00:45 UTC on Josh's "send it."

Preview `signed-quote-pdf-preview.html`: the real PDF, made with the app's own `services/pdf.py` via weasyprint 69.0 on the extracted backend, sample data. Files `signed-quote-pdf-round/` (`backend/services/pdf.py` + `SHA256.txt`), base GitHub `main` `3dca289`. Made by `prototype-tools/quote-pdf/make_signed.py --final`; checked with `render_signed.py` (block present when accepted, with and without the owner's signature; absent on today's code, the crew copy and a sent quote).

Found while writing this: the accept route files "EST-… accepted.pdf" from the quote as it was *before* the accepting write (`routes/estimate_send.py` ~654, `file_accepted_quote_pdf(est, …)`), so that copy would have no signature (and its status label shows the old status). The brief has it made from the stored, accepted quote.

---

## The message for Emergent

# The client's signature on the accepted quote PDF

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

From the admin chat, on Josh's word. He went through a preview of the real quote PDF, made with the app's own `services/pdf.py` at **GitHub `main` `3dca289`**, and chose this.

- **Nothing under `app/employee/*` or `components/crew/*`.** The crew's copy of the quote doesn't change.
- **No backfill:** no stored quote or filed PDF is rewritten.
- **Never git stash.**

## What Josh wants

When a client accepts a quote online, the signing page already stores their drawn signature and typed name (`signer_name`, `signature_data_url`). The quote PDF never prints them.

Now an **accepted** quote's PDF ends with a **Signed and accepted** section, just before the thank-you line:
- **The client's side:** their drawn signature over a rule, their name, and "Client · accepted online on 15 Dec 2026 at 4:12pm", in the business's own time zone.
- **The owner's side,** only when the business has a saved signature (`business_profile.signature_url`, Settings › Business): that signature, the owner's name (`owner_name`), and "For {business name}".
- **One grey line under both:** "The client signed online to accept this estimate and the terms above."

**Where it does not appear:**
- on a quote that isn't accepted;
- on a quote marked accepted by hand (it has no drawn signature);
- on the crew's copy (`crew=True`).
- The client's IP address is never printed.

## Part A — the one file Josh is uploading to this chat

Josh is adding two files to this chat: `pdf.py` and `SHA256.txt`. The preview he already added (`signed-quote-pdf-preview.html`) is the look.

**If `pdf.py` isn't in this chat when you reach this part, stop and say so.** Don't rebuild it from this brief.

| File uploaded | Goes to | Today's sha256 (must match before you copy) | sha256 after |
|---|---|---|---|
| `pdf.py` | `backend/services/pdf.py` | `2d3d1610cd56756bb167c85018d96e062e783c02f4efd8616375ff4b05f0d67a` | `a9c9b8b4ed88b122447ca95f3a83a205ecccb2ea773807ed8a24ad67685f8673` |

1. **Check before copying.** If the file in `/app` differs from "today", stop, copy nothing, and say so.
2. **Copy, then check** the "after" sum.

**What the file changes.** Only these three things:
- `_css`: the `.signed` styles.
- Two new helpers, `_signed_at` and `_signed`. `_signed` returns nothing unless `status` is `accepted` and `signature_data_url` is a PNG data URL. `_signed_at` reads `business_profile["timezone"]`; with no zone, it prints the time with "UTC".
- `render_estimate_pdf`: the sections are kept as a list, and the signed block goes in just before `footer`, or last when the footer is switched off. It is skipped when `crew=True`.

Nothing else in the file changes.

## Part B — two small backend changes

1. **The business's time zone in the business profile.** Both builders, `routes/pdf.py` `_business_profile_for` and `routes/estimate_send.py` `build_business_profile`, add `"timezone": str(await tz_for(admin_id))` (`services/tenant_tz.tz_for`). That covers every quote PDF: the download, the email, the filed copy and the data export.
2. **The filed accepted copy carries the signature.** In the public accept route (`routes/estimate_send.py`, where it calls `file_accepted_quote_pdf(est, …)` after the accepting write), pass the **stored quote read back after that write**, with the business filter, instead of the pre-accept `est`. That copy then has `status: accepted`, `accepted_at`, `signer_name` and `signature_data_url`. Today the pre-accept dict also prints the old status on the filed copy; this fixes that too.
   - Leave the hand "Mark as accepted" path (`routes/estimates.py`) as it is. It already passes the updated quote, and it has no drawn signature, so it gets no block.

## Checks

**New tests, `test_signed_quote_pdf.py`.** Render in-process and read the text with `pypdfium2`, as `test_c7_crew_quote.py` does. TS_ data only.
- An accepted quote with a drawn signature shows "Signed and accepted", the signer's name, and "accepted online on … at …" in the business's zone. For example, 05:12 UTC on 15 Dec shows as 4:12pm for `Australia/Melbourne`.
- With a saved owner signature, the owner's name and "For {business}" show. Without one, only the client's side shows.
- No block on a `sent` quote, on one marked accepted by hand (no signature), or on `crew=True`.
- The signer's IP never shows.
- Through the dry-run server's public accept route, a TS_ quote with the job-folder tree (`CLOUD_FAKE=1`) files "EST-… accepted.pdf", and that file has the block and the status "accepted".

**Also run** the PDF, crew-quote, quote send/accept, quote-revise and job-folder files you used before, and give the counts.

**Screen check.** Restart the front end first. Download a TS_ accepted quote's PDF from the builder at 1440, and put a picture of its last page in the report.

Remove every row you seeded.

## What's New

**No card.** Josh said "leave the whats new out for now". Don't write to the What's New draft.

## Rules

- **Nothing from your suggestion list.** Nothing outside this brief.
- **No key, password or admin id** in any reply.
- **Commit:** only the files this round touches, the tests, and the report: `memory/reports/signed-quote-pdf-report.md`.
- **Save to GitHub and Publish are Josh's clicks.**
