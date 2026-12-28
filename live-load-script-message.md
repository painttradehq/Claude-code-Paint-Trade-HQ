**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

## Round: finish the live load-test script, test it on the dry-run server, save it to the repo. Don't run it against the published app

Emergent support has confirmed that a controlled load test on Josh's published app is allowed. It must run **from outside the Emergent workspace**, because workspace traffic leaves through shared addresses and gets limited at the hosting edge. Josh will run it himself in **Grafana Cloud k6**, from its web script editor, or locally with `k6 run`. So the script has to be one self-contained file. **No request of any kind goes to painttradehq.co in this round.**

### 1. Move and finish the script
Move `/app/test_reports/k6/live.js` to **`/app/loadtest/live.js`**, inside the repo so it reaches GitHub, and make it:
- **Sign-in:** read the test login from **`__ENV.PTHQ_TEST_ACCOUNT_USERNAME`** and **`__ENV.PTHQ_TEST_ACCOUNT_PASSWORD`**, the names Josh saved; drop the `LOADTEST_*` names.
  - Never put a value in the file, and never print or log one.
  - Sign in **once**, in `setup()`, and reuse the token. The admin sign-in allows 10 tries per 5 minutes.
- **Address:** `__ENV.BASE`, defaulting to `https://painttradehq.co`.
- **Guard:** in `setup()`, read the signed-in business's name and **stop the whole run unless it starts with `TS_`**. Josh's test business is "TS_ Testing Agent".
- **Stay off the app's own rate-limited routes.** After the one sign-in, don't call these:
  - any login, reset or sign-up route
  - `/api/public/*`
  - `/api/platform/*`
  - `/api/blobs/*`
  - `/api/calendar/feed.ics`
  - `/api/qr-codes/*`
  - `/api/leads/inbound`
  - the daily-report exports

  (The full list is `backend/rate_limiter.py`.)
- **Only do these:**
  - owner reads: dashboard, clients, quotes, invoices, jobs, calendar, leads
  - creating then updating a client named `TS_ K6 …`
  - creating a quote for it

  **Never touch** anything that sends an email, text or push, Lucy or any AI route, Stripe, client links, crew logins, or Settings.
- **Pace like a real person:** one action every 3 to 5 seconds.
- **Levels:** 25, then 50, then 100 at once, each steady for 3 minutes, with a short ramp between. Never more than 100.
- **Stop rule:** use k6 thresholds with `abortOnFail` to stop at once if:
  - more than 5% of requests fail
  - the 95th percentile goes past 5 seconds
  - any `502` comes back (the published app restarts when it runs out of memory)
  - any `429` comes back
- **Tell the two kinds of 429 apart, and count each:**
  - the app's own: a JSON body with `"detail": "rate_limited"` and a `Retry-After` header
  - the hosting edge's: an HTML page or "error 1015" with a `cf-ray` header

  Report which one stopped the run.
- **Clean up:** in `teardown()`, delete what the run made, through the app's own routes, as the test account. Also add a **`-e MODE=cleanup`** run that deletes every client and quote whose name starts with `TS_ K6` in the signed-in business, after the same `TS_` guard, for when a run is stopped before teardown. Never write to the database directly.
- **Grafana Cloud:** `options.cloud` with a test name and the load zone `amazon:au:sydney`, where the clients are. Add a comment saying the zone can be changed, and that `options.cloud` is ignored by `k6 run`.

### 2. Test it on the dry-run server only
Check the dry-run address first and stop if it isn't set. Point `BASE` at it, sign in as a seeded TS_ owner, and report:
1. a 1-minute run with 3 people: requests, failures and timings, and that only the allowed routes were called (list them with counts)
2. the guard refusing a business whose name doesn't start with `TS_`: make one on the dry-run server with a TS_ email, and remove it after
3. the stop rule firing once on purpose, for example with a 1 ms threshold
4. `MODE=cleanup` leaving zero `TS_ K6` rows

Finish with TS_ rows at zero.

### 3. Instructions for Josh
Write **`/app/loadtest/README.md`** in plain words, two short parts:
- **Grafana Cloud k6:**
  - add the two names as environment variables (Settings › Environment variables), with the values typed there
  - create a test, paste `live.js` into the script editor, and press Run
  - keep Manage Publishes › Monitoring open
- **Your own computer:** install k6, then the one `k6 run` line with the two `-e` values typed in the terminal. For cleanup, the same line with `-e MODE=cleanup`.

### 4. Commit
Commit `loadtest/live.js` and `loadtest/README.md` only; no app code changes. Show the script's settings (levels, pace, routes, stop rule) in your report.

**What's New:** no card. Nothing in the app changes.
