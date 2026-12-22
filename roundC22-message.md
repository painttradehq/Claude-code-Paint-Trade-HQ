Round C22 — The Crew notice's words brought up to date, and one out-of-date test. Save this message as `memory/specs/crew/c22-round-message.md` and the spec below (from the line "# C22 —" to the end) as `memory/specs/crew/c22-crew-notice-words-notes.md`. No file upload comes with this round.

This is a crew round on Josh's word. It does not start, continue or change any admin-chat round. If an admin-chat round is in progress or waiting, finish that first; this round is separate and starts after it.

Rules for this round:
1. Touch only: `backend/content/legal/crew-notice.md`; `backend/tests/test_crew_signup_audit.py` (`test_09` only); plus this round's own saved message and spec, its report, one picture and its PRD note. Nothing under `frontend/`, no other file under `backend/content/legal/`. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. The words are in §1, exact.
3. Tests only through `backend/scripts/run_tests.sh` with the files named in §3 — never a bare `pytest`, no full-suite run. Counts from the runner's own summary line.
4. `TS_` rows only, reached only through the dry-run test server, never the preview backend; deleted or restored at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`; no real alert, email or SMS.
5. No What's new card. Nothing published.
6. Report at the end, starting with the words **"Round C22 done"**, as `memory/reports/roundC22-report.md`: each check in §3 as agent-tested or Unverified at both sizes; the changed files; the test counts; then a "spec silences" list for the owner; a picture of the notice's new words at 390 wide under `memory/reports/roundC22/`. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c22-crew-notice-words-notes.md`):

# C22 — The Crew notice says what the app really collects (spec v1.0, 22 Dec 2026)

Live facts read from `main` at cae16e7. The notice (`backend/content/legal/crew-notice.md`) is out of date: it lists an emergency contact, which is no longer stored or returned; it leaves out the home address (the joining wizard requires it), the optional profile photo, and time off (Round C19); it says "job" where the crew app says "project".

## 1. The words — `backend/content/legal/crew-notice.md`, these lines only

1. Header line → `**For crew members · Version 1.1-draft · 22 December 2026**`
2. Under **What is collected**, the whole paragraph → "Your name, date of birth, home address, phone and email, and a photo of you if you add one. The licences, checks and documents you upload. When you sign in and out of a project, and where you are at those moments. Your daily reports and photos. Days and hours you take off, and any note you add to them. Training you complete. Messages you send in the app."
3. Under **Location**: "sign in or out of a job" → "sign in or out of a project".
4. Under **Emails and texts**: "job and shift messages" → "project and shift messages".

Every other word stays. The new version line is what makes the gate (Round C21) show once to crew who agreed to 1.0-draft.

## 2. One out-of-date test — `backend/tests/test_crew_signup_audit.py`, `test_09`

It invites the made-up crew id `"someone-else"`, which the server has refused since B-160. Use the business's other crew member instead: add the `seed` fixture to the test and put `seed["crew_a_new"]` in place of `"someone-else"`. Nothing else in the test changes.

## 3. Verify

- Through `backend/scripts/run_tests.sh`, these files: `tests/test_crew_signup_audit.py`, `tests/test_c21_notice_gate.py`, `tests/test_c5_crew_documents.py`, `tests/test_c12_must_reads.py`. Expected: 0 failed.
- Testing agent, 390 × 844 then 360 × 800, iPhone user agent with touch, TS_ Alpha through the dry-run test server:
  1. A TS_ crew member on `1.0-draft` signs in → the gate, "The crew notice changed on 22 December 2026."; the link shows the new words with the TS_ business's name; tick → the Dashboard; a reload shows no gate.
  2. The accept call blocked (a route abort on `**/api/employee/notice/accept`), tick, Continue → "No connection. Try again." and the screen stays; unblocked, Continue → the Dashboard.
  3. A new TS_ crew member the TS_ owner adds finishes the whole wizard (address, licence, White Card, a new password; made-up TS_ details and pictures) → no gate, also after a reload.
