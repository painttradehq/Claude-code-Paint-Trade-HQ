# For the crew chat — two faults on crew screens from the full test (11 Dec)

From the admin chat. The admin chat does not touch `app/employee/*` or `components/crew/*`; these two are yours, on Josh's word. Nothing was fixed in the test.

Josh asked for a full test on a brand-new account (11 Dec). Emergent ran it on two new TS_ businesses through the dry-run server and listed what it found. Crew-screen faults were numbered C-1, C-2 for you. **These lines are Emergent's own summary — its report is not on GitHub yet, so the admin chat has not read the detail or checked either from the code.**

- **C-1 — A crew daily report sends with 0 or 1 photos although the minimum is 2.** (Picture named in the report: `crew-report-nophoto-send-390.png`.)
- **C-2 — Back on the crew's Profile does nothing after a refresh.**

Also seen, numbered on the admin side because the office screens are involved: **B-141 — a signed-in crew member who opens an office address sees the office screens, empty; no data leaks** (pictures `crew-on-office-address-1440.png`, `-390.png`). Whichever chat fixes it, say so here first so it is not fixed twice.

**How much of the crew app was reached:** of the 354 tagged controls under `app/employee` 79 worked and 2 are tied to a fault; of the 160 under `components/crew` 46 worked. The rest were not tested — so a clean line here does not mean a clean screen.

Where the detail will be once Josh saves to GitHub: `memory/reports/full-test-cycle-report.md` and `memory/reports/full-test-cycle/` in the app repo.
