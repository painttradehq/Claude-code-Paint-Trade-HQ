**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

## One question: what is making the failed sign-outs? Look only; change nothing

In the last round, the preview backend's log (`/var/log/supervisor/backend.out.log`) showed **88,172 `POST /api/admin/logout` → 401**, about **2,119 `POST /api/employees/logout` → 401** (shown cut off as "employees/logo…"), and **2,488 `POST /api/admin/login` → 401**. Josh wants to know where they come from.

From the log alone, with no new traffic, no code change and no request to the published app, report:

1. **When:** the first and last time for each of the three, and how many per hour. Are any still arriving now? Give the count in the last 10 minutes.
2. **From where:**
   - Split by caller address: `127.0.0.1` means something inside the pod (the test suite, a script, k6); `10.x` means it came in through the preview link, so a browser or another outside caller.
   - Say whether they line up with the k6 runs or the test suite runs.
   - Give the user agent if the log has it.
3. **The cause, if it can be seen:** the front end has a guard against re-entering sign-out (`frontend/utils/api.ts` ~128, "it looped forever" in Round C1). Is any of this an old browser tab running front-end code from before that guard, a test that signs out with a dead token on purpose (`test_refresh_preview_http.py` does), or something in today's code that still loops?
4. **The 2,488 failed admin sign-ins:** are these the test suite's wrong-password checks and the k6 runs, or something else?
5. **The published app:** if you can see its log, say whether the same pattern is there; if you can't, say so. Don't send it any request.

Answer in a few lines. If it turns out to be a real loop in today's code, describe it and stop; don't fix it this round.

**What's New:** no card. Nothing in the app changes.
