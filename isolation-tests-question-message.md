# The three tenant-isolation tests that have been red since mid-November — a read-only question — DRAFT, NOT SENT (waits for Josh's "send") — SUPERSEDED 4 Dec: asked as question 3 of `three-test-questions-message.md`

## Why

Keeping each business's records apart is one of Josh's rules. The file that proves it is `backend/tests/test_tenant_isolation.py` (17 tests). Emergent's reports have said, round after round, that three of its tests fail "the same way before and after" — and none says which three, or why:

- `memory/reports/fix-round-k-report.md`: "three `test_tenant_isolation` cases … fail the same way on the previous commit".
- `memory/reports/roundC8-invites-report.md`: "run alone, the same three tests in that file are red before and after".
- `memory/reports/cleanup-and-terms-report.md`: the file is among those with "the same seven" failures.
- `memory/reports/archive-anything-report.md`: "`test_tenant_isolation.py` has 3 failures that are also there without this round's changes."

So they are red when the file is run by itself, and have been since at least Fix Round K. They cannot be run from this chat (no database here).

---

## The message for Emergent

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat. **A question only — change no code and no test.**

Your reports since Fix Round K say three tests in `tests/test_tenant_isolation.py` fail before and after each round. Run that file by itself through `scripts/run_tests.sh` and tell Josh, for each of the three:

1. the test's name;
2. the line that fails and what it expected against what it got — the route, the two businesses involved, the status or the row returned;
3. in one plain sentence: **can one business see or change another business's records there, yes or no** — or is the test out of date (say what changed, and in which round);
4. the first commit at which it is red, if `git bisect` finds it within a few minutes.

Stop after the answer. If any of the three is a real leak, say so first, in the first line of your reply. No key, password or admin id in the reply.
