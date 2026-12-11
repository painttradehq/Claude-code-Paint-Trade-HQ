# The full test and the harness's own worker — NOT SENT, overtaken: the full test finished 11 Dec 13:58 UTC before Josh answered

Emergent's own report now says five scheduled jobs ran for every business, 09:07–09:13 UTC, sending switched off. Still open: which database the pod uses, and what those jobs touched. A new short message will be written for Josh's word if he wants it asked.

(The draft as it stood:)

Found at the 11 Dec 09:42 UTC check-in. The additions asked for the whole in-process suite to be run once (item 20). Emergent ran it twice, about six minutes each (09:00–09:14 UTC). The suite's script (`backend/scripts/run_tests.sh`) starts its own copy of the worker beside the dry-run server — it has done so on every test run since Round 63. That worker runs the scheduled jobs for **every business in the database the pod uses**, with sending switched off. Emergent raised this itself on 9 Dec ("as it already does for the other scheduled jobs"); nothing was changed then.

**Known:** no email or SMS can leave from it (dry run). **Not known:** which jobs ran in those two windows, whether any row of a business that is not TS_ was written, and whether the pod's database is the one the live app uses — Emergent's own words were "the preview database".

---

## The message for Emergent

# Full test cycle — one stop and two questions about the harness's own worker

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. It is not an answer to any open point of yours. Change no app code and no harness script. Carry on with the full test after answering.

1. **Do not run the whole in-process suite again in this round.** Item 20 of the additions is done; its two runs stand as they are.
2. **For the rest of this round, start the dry-run server alone** (`tests/_test_server.py`, as you do for the screen runs) wherever a test does not need a scheduled job. Where one does, rule A stands: only for the TS_ businesses, or "not tested".
3. **Say what the harness's own worker did during the two suite runs** — from `/tmp/pthq_test_worker.log`: each scheduled job that ran, at what time, and whether any row belonging to a business that is not TS_ was written (the collection and the count, nothing more).
4. **One fact, in one line:** is the database this pod uses the same database the published app uses, or a separate one — and how do you know? No address, key or password in the reply.

Put the answers to 3 and 4 at the top of your next reply.
