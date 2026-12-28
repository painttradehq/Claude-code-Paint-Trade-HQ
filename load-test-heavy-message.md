**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

## Round: heavier k6 test on the preview, and a live-test script that is written but not run

Thanks for the k6 report. This round has four parts. **No request of any kind goes to the published app (painttradehq.co) in this round.**

**Cap:** never go past the number of people at once named below. Last time the stress run climbed to 500 when Josh had picked 100. Here, every run stops climbing at its stated top.

### 1. Heavy run, on the dry-run test server only
- Traffic goes to the dry-run server at `http://127.0.0.1:8021`, not the public preview link. That leaves out the hosting layer that sent the 429s, so this measures the app itself. Check the address first and stop if it is not set.
- Use the same script, the same four kinds of people and the same pace as last time, so the two sets of results can be compared.
- **Levels:**
  - Load: 500 at once, steady for 5 minutes.
  - Spike: 50, then 1,000, then back to 50.
  - Stress: climbs to 1,000 and stops there.
- Use TS_ rows only. Delete them after and read the count back as zero.
- **Report for each run:**
  - requests sent
  - failures, by page
  - median and 95th percentile of the requests that were answered
  - how many people were on at the point where it started failing or slowing past 5 seconds
  - whether the backend restarted
  - CPU and memory of the server at the worst point, and how much of that k6 itself used, since it shares the machine
- The preview may fall over. That's fine. Bring it back up after and confirm it answers.

### 2. Last run's two failed "create quote" calls
From the log, say why they failed: a timeout, an error message or a status code. Don't change any code.

### 3. Live-test script: write it, don't run it
Write `live.js` for a later round against the published app, signed in as the separate test account Josh has made. First, say whether `LOADTEST_EMAIL` and `LOADTEST_PASSWORD` are both set in this pod: yes or no for each, from the names only. Never print, log or echo their values. The script must:
- **Sign in once** with `LOADTEST_EMAIL` and `LOADTEST_PASSWORD` from the secrets card (Josh adds them; never ask for them in chat), then reuse the token. The admin sign-in is limited to 10 attempts per 5 minutes.
- **Refuse to start** unless the signed-in business's name starts with `TS_`. This is the guard that keeps it off Josh's account.
- **Only do these:** owner reads (dashboard, clients, quotes, invoices, jobs, calendar, leads) and creating then updating a TS_ client and creating a TS_ quote in that test business.
- **Never touch:** anything that sends (email, text, push), Lucy or any AI route, Stripe, client links or public pages, crew logins, Settings.
- **Pace each person like a real one:** one action every 3 to 5 seconds.
- **Levels:** 25, then 50, then 100 at once, each steady for 3 minutes.
- **Stop rule:** stop at once if more than 5% of requests fail, the 95th percentile goes past 5 seconds, or any 502 comes back. Emergent's support says a published app restarts when it runs out of memory and shows 502s while it does.
- **Clean up after:** delete what it made through the app's own routes, as the test account. Don't write to the live database directly.

Show the script's settings (levels, pace, routes) in the report so Josh can read them before the live round.

### 4. Check two connector bugs again (B-152 and B-153, which you committed as B-144 and B-145). Test only, change nothing
Josh says the other Claude saw them again today. Do this on the dry-run server, on a TS_ quote, through the connector tools in-process, as `tests/test_connector_b144_b147.py` does:
1. Run `tests/test_connector_b144_b147.py` and give the pass / fail count.
2. **The exact case:**
   - Make a TS_ Library item with no rate.
   - Call `update_quote` with a line carrying that `library_item_id`, `"rate": 45` and `qty: 10`.
   - Report the subtotal before and after; it should go up by $450.
   - Report the warning that came back.
   - Report that line as `get_estimates` (with `id`) returns it, showing `rate`, `own_rate`, `rate_from` and `total`.
3. **The builder case:**
   - Give a Library line its own price of $45 the way the builder saves it (`rate_override`).
   - Report that line from `get_estimates`.
   - Send every line back exactly as read, with `line_id`, and report the subtotal before and after; it should be unchanged.

If either case fails, say exactly where and stop; don't fix it this round. Delete the TS_ rows after.

**What's New:** no card. Nothing in the app changes this round.
