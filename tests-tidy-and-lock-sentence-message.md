# Four test repairs and one sentence — SENT to Emergent 4 Dec 12:32 UTC on Josh's "send"

From Emergent's answers of 4 Dec (`memory/reports/three-test-questions-4dec.md` in the app repo) and its Reset to draft report. No prototype: nothing here changes a screen's look. No What's new card: one sentence of an existing message changes, nothing else a customer sees.

## What the answers showed

- **No test shows one business reaching another's data.**
- **The invoice PDF test** (`test_r61_invoice_doc.py`) is out of date since Fix Round K (`2b8b794`, B-067): the quote's scope moved from the invoice's Job box to under each charge line; the test's row has no scope.
- **The archive tests** pass alone and fail after `test_r101_quote_edit_rules.py`: R101's clean-up deletes a job that is not archived, which the archive round refuses, so it leaves a job behind.
- **The three isolation failures** are the test's own set-up: two expect business B's dashboard money to be $0 while the fixture gives B a $100 job (the Dashboard has counted accepted jobs not yet started since Fix Round J B-038, on purpose); the third stops before testing anything because the seed gives business A no daily report — **so daily-report isolation is not proven by that file today.**

---

## The message for Emergent

# Four test repairs and one sentence

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat, on Josh's word, after your answers of 4 Dec. Two commits. No file is coming with it. Not an answer to your open questions and not a word for your "next action items". **The emergency contact still waits for the admin chat's brief.**

## Part 1 — Four test repairs. No app code changes.

**Where:** `backend/tests/` only — the test files and `tests/seed.py`. If any repair seems to need a change outside `backend/tests/`, stop and report; do not make it.

1. **`test_r61_invoice_doc.py`** — give the test's charge row `"scope": "Interior repaint"` and keep the assertion, as you proposed.
2. **`test_r101_quote_edit_rules.py`** — its clean-up archives the job before deleting it, so nothing is left behind.
3. **`test_tenant_isolation.py`, the two dashboard checks** (`test_step3_lists_as_b_admin`, `test_step8_team_member`) — business B's own $100 job must not fail a check that looks for business A's data. Build the fixture's job after the list checks, or have the money check allow B's own figure — whichever keeps the check as strict as it is about A's data. Say which you chose.
4. **`test_tenant_isolation.py::test_r19_daily_reports_isolation`** — the seed gives the TS_ business A one daily report, so the check really runs.

**If, once it runs, the daily-reports check fails — business B can see or change business A's daily report — stop there, change nothing more, and put that first in the reply.**

**Checks:** each file alone, then these in one call: `test_r101_quote_edit_rules.py test_archive_anything.py`, then `test_tenant_isolation.py`. Every run through `backend/scripts/run_tests.sh`; never a bare `pytest`. Give the runner's summary line for each. The archive file's three failures in company are gone; the isolation file has no red test; `git diff --stat` shows `backend/tests/` only.

## Part 2 — One sentence

**Where:** `services/quote_guard.py`, `accepted_final_sentence`, and any test that quotes it.

The message shown when someone tries to change an accepted quote ends "…use Reset to draft — {first name} will need to accept it again." Since the Reset to draft round that is true only when the price changes. It becomes:

**"{number} is accepted, so it can't be changed as it stands. To change it use Reset to draft — {first name} accepts it again only if the price changes. Extra or changed work goes {on the job …} as a variation."**

Only those words; the rule itself is not changed.

**Check:** saving a changed accepted TS_ quote in the editor is refused with the new sentence, seen on screen at 1440.

## Rules

Nothing under `app/employee/*` or `components/crew/*`. No notices or banners. No key, password or admin id in any reply. TS_ rows 0 left. Report: add a section to `memory/reports/three-test-questions-4dec.md`. No What's new card. Save to GitHub and Publish are Josh's clicks.
