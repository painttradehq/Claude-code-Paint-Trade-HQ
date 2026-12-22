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
