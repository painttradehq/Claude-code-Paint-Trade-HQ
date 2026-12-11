# Small fixes, 11 Dec — "Signed by undefined" on the client's page, and three one-line tidy-ups — DRAFT, not sent (waits for Josh's "send")

Josh, 11 Dec 00:08 UTC: "check" — read as: check the fault this chat raised in the message before it ("Signed by undefined" on the client's quote page). Nothing new was on GitHub to check (`main` = `460456b`).

## What the check found (app repo `460456b`, read-only)

**The fault is real, and it shows in two places on the client's quote page (`app/quote/[token].tsx`).**
- Mark as › Accepted in the admin stamps `accepted_at` only — there is no signer, because nobody signed (`routes/estimates.py` `update_estimate_status`). Only the client's own Accept stores `signer_name` (`routes/estimate_send.py`).
- Line 68, the dark bar at the foot: `` `Signed by ${data.signer_name} on ${fmtDate(data.accepted_at)}` `` → **"Signed by undefined on 28 Nov 2026"**.
- Line 60, the green strip at the top: `Accepted by {data.signer_name} on …. Thank you!` → **"Accepted by  on 28 Nov 2026. Thank you!"** — a gap where the name should be.
- Emergent saw the first on its own test quotes in the variation round ("Signed by undefined") and left it, rightly — not its round.
- Everywhere else that prints the signer has a fallback: the client page in the CRM shows "signed by …" only when there is a name; Reset to draft falls back to the client's name; the PDF prints no signer.
- **Related, smaller:** the Estimates list writes "Signed by {client's name} · not invoiced" for a quote accepted by hand (`app/admin/estimates.tsx` line 52 falls back to the client's name) — it says signed when nobody signed.

**The three tidy-ups** are the small gaps found when the last two rounds were read against their briefs (10 Dec): the builder's reload after a refused save misses `withKinds` (B-132); the builder's save sends `variation_block` back to the server, which drops it; and the Estimates list's variations line wraps to three lines.

---

## The message for Emergent

# Four small fixes — the client's page when a quote was accepted by hand, and three one-liners

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. One small round, four parts, one commit each, one short report. No prototype — nothing new is drawn. It is not an answer to any open point of yours or to your "next action items"; change nothing for those.

**Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten. No backfill.**

## Part 1 — The client's quote page never prints a signer who is not there

**The fault:** a quote marked Accepted by hand in the admin has an `accepted_at` and no `signer_name`. On the client's page (`app/quote/[token].tsx`) the dark bar at the foot then reads "Signed by undefined on {date}", and the green strip at the top reads "Accepted by  on {date}. Thank you!".

**Show it first (TS_):** a TS_ quote, sent, then Mark as › Accepted in the admin; open its public link → both lines as above.

**The rule:**
1. **With a signer name, both lines read exactly as today.**
2. **With none:** the green strip reads "Accepted on {date}. Thank you!", and the bar reads "Accepted on {date}" followed by the extras text when there is one, as now.
3. **The Estimates list** (`app/admin/estimates.tsx`): for an Accepted quote with no signer name the flag reads "Accepted by hand · not invoiced" — it reads "Signed by {client's name} · not invoiced" today, when nobody signed. With a signer name it stays "Signed by {name} · not invoiced".
4. Nothing is stored: a quote accepted by hand still has no signer.

## Part 2 — The builder fills in a line's kind after a refused save too (B-132)

In `Builder.tsx`, the reload after a refused save (`status === 409` → `setEst(r.data)`) is the one place that takes a server copy without `withKinds`. Make it `setEst(withKinds(r.data))`. Nothing else.

## Part 3 — The builder's save does not send the variations back

`variation_block` is read with the quote and sent back in the builder's save, where the server's model drops it. Add `variation_block` to `STRIP` in `estModel.ts` so it is not sent at all. Nothing else.

## Part 4 — The Estimates list's variations line on two short lines

Under an Accepted quote's total the line reads "+ {amount} in {n} approved variations" and wraps to three lines in the 96 px Amount column. Make it two short lines, right-aligned: "+ {amount}" (as now, in the accent colour), and under it "{n} variation" / "{n} variations". The column's width, and every other row, stay as they are.

## Checks

**In-process, TS_ business:** the public answer of a quote accepted by hand carries no signer name; the builder's PUT body for an Accepted quote with an approved variation has no `variation_block` key, and the stored quote is identical before and after; the existing quote, quote-guard and variation-in-quote tests pass.

**On screen,** testing agent, 1440 then 1024, and the client's page also at 390 × 664:
- Part 1: the hand-accepted TS_ quote's public page — the strip "Accepted on {date}. Thank you!", the bar "Accepted on {date}"; a TS_ quote the client signed — both lines with the name, as before; the Estimates list's flag for each;
- Part 2: an Accepted TS_ quote holding a line with no kind — change its rate (the save is refused), then change it again → the refusal shows again, the box does not quietly go back;
- Part 4: the list's row for the quote with approved variations — two short lines under the total, no other row moved.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/small-fixes-11-dec-report.md`. **No What's new card** — each puts right something that should already have been so. Save to GitHub and Publish are Josh's clicks.
