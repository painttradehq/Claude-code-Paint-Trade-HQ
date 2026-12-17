# Re-issued invoice lines get their own ids (B-164) — SENT 17 Dec on Josh's "another fix"

Josh, 17 Dec ~00:20 UTC, pasted the other Claude session's updated list "PTHQ bugs – 15 Dec 2026" with **"another fix"**. Its B-137 – B-140 are this chat's B-152 – B-155 (the connector fixes, on GitHub `285fca8`; its own note says B-140 "fixed 16 Dec — lines now link"). Its **B-141 (17 Dec, job 20 Convention Centre Place, EST-0043)** — credit and re-issue of part-paid INV-0030 made INV-0034 (credited again) and INV-0035, an exact copy with the $20,654.32 payment moved on and its amounts locked, so the four balcony-cleaning variations can't be taken off — **is B-156, already fixed** (an unsent re-issued invoice opens editable; on GitHub `285fca8`; live only once published). **INV-0035 itself was made before the fix: its payment has no "carried" mark, so it stays locked after publishing (no backfill)** — a one-off unlock needs Josh's word. **One new thing in its report, checked in the code at `285fca8`:** the re-issued invoice copies the old invoice's lines **with the same line ids** (`credit_reissue` copies `lines` as they are) — the same ids appear on INV-0030, INV-0034 and INV-0035. No server code looks lines up by id across invoices today (`lines.id` not queried), so nothing is mis-linked now, but each invoice's lines should have their own ids. Bug number B-164.

---

## The message for Emergent

# Re-issued invoice lines get their own ids — B-164

**Start this after the job round (B-159 – B-161, B-163) is finished and reported.**

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. **Server only, one commit.** It is not an answer to any other open point of yours or to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten — no backfill. Do not run the whole suite.**

Seen on the live app: credit and re-issue copies the old invoice's lines onto the new invoice **with the same line ids** (`routes/invoices.py` `credit_reissue` copies `lines` as they are), so the same ids sit on the credited invoice and every re-issue of it.
1. In `credit_reissue`, each line copied to the new invoice gets a **new id**; everything else on the line stays — name, quantity, rate, GST, kind, detail and **`source_line_id`** (so a variation or stage stays linked to the new invoice exactly as today).
2. The carried payments keep their ids (they leave the old invoice, as today).
3. Nothing else changes.

## Checks

**In-process, through the dry-run server, TS_ only:** a sent TS_ invoice with three lines (one linked to an approved variation by `source_line_id`) and a part payment → `credit-reissue` → the new invoice's line ids are all new and none equals the old invoice's; names, amounts, GST and `source_line_id` unchanged; `get_projects` (connector) shows the variation on the new invoice; a line credit on the new invoice after sending works by its new id. `tests/test_credit_reissue_b156.py` and `test_r12_money.py` still pass.

## What's new

No card — too small to tell users.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: a short section at the end of `memory/reports/jobs-events-fix-report.md`. Save to GitHub and Publish are Josh's clicks.
