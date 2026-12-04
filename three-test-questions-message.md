# Three questions about tests — read and run only — SENT to Emergent 4 Dec 12:19 UTC on Josh's "send"

Josh, 4 Dec, to "say send and I'll ask all three in one message, once Emergent is free": "send". Emergent was stopped (the crew's Round C16 had just reported). This takes in `isolation-tests-question-message.md` (drafted 30 Nov, never sent), which is now closed.

**No code, no test and no data is changed by it.** The three questions:

1. **`test_r61_invoice_doc.py::test_invoice_pdf_band_and_bar_gone_rows_in`** — failing before the Reset to draft round too. Which assertion, since which commit, and is the invoice PDF wrong or the test out of date? (From the code: the test expects the quote's scope text on the invoice's job card; since Fix Round K the scope prints under each charge line.)
2. **`test_archive_anything.py`** — three failures in Emergent's combined runs, not mentioned in its report. Run alone, then after `test_r101_quote_edit_rules.py`; if it fails only in company, which rows it trips over and whether the app or the test is at fault.
3. **`test_tenant_isolation.py`** — three tests red since about Fix Round K, never named. Name each, the route, what came back, and say plainly whether one business can read or change another's data.

For each: the command, the runner's summary line, the failing assertion, the verdict (app fault / test out of date / tests tripping over each other) and the smallest fix proposed — **proposed only**. Anything that shows one business reaching another's data goes first in the reply. Saved by Emergent as `memory/reports/three-test-questions-4dec.md`.

The message also says: the emergency contact questions Emergent put to Josh wait for the admin chat's own brief — build nothing for them from the note alone.
