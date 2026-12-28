# Load test for the published app

`live.js` signs in **once** as the test business, checks that the business's name starts with `TS_` (it stops if not), then acts like 25, then 50, then 100 people for 3 minutes each. It only reads the owner's pages and creates clients and quotes named `TS_ K6 …`, which it deletes at the end.

It stops by itself if more than 5% of requests fail, if the slowest 5% take longer than 5 seconds, or on any `502` or `429`.

Run it from **outside** the Emergent workspace. Never type the login into `live.js`.

## Grafana Cloud k6

1. **Configuration › Execution resources › Environment variables** (the address is `<your stack>.grafana.net/a/k6-app/settings`): add `PTHQ_TEST_ACCOUNT_USERNAME` and `PTHQ_TEST_ACCOUNT_PASSWORD`, and type the test account's values there.
2. **Testing and Synthetics › Performance › New test › HTTP API**, choose the script editor, paste all of `live.js`, press **Create**, then **Run Test**.
3. Keep Emergent's **Manage Publishes › Monitoring** open while it runs.
4. If a run was stopped before it could tidy up: create a second test the same way with `cleanup.js` pasted in, and run it once. It sends no load; it only deletes the `TS_ K6` clients and quotes.

The test runs from Sydney. To change that, edit `loadZone` near the top of the script.

## Your own computer

1. Install k6: https://grafana.com/docs/k6/latest/set-up/install-k6/
2. In a terminal, in this folder, with the two values typed in place of the dots:

   ```
   k6 run -e PTHQ_TEST_ACCOUNT_USERNAME=... -e PTHQ_TEST_ACCOUNT_PASSWORD=... live.js
   ```

3. Cleanup, if a run was stopped before it could tidy up:

   ```
   k6 run -e PTHQ_TEST_ACCOUNT_USERNAME=... -e PTHQ_TEST_ACCOUNT_PASSWORD=... cleanup.js
   ```

## What the end of a run tells you

- **stop rule: did not fire** — all three levels ran.
- **STOPPED THE RUN: …** — the reason is named. A `429` is counted as *from the app* (the app's own limiter) or *from hosting* (the hosting edge), so you can tell which one it was.
- **cleanup … 0 left** — nothing of the run remains. If it says rows are left, run `cleanup.js`.
  In Grafana Cloud a run stopped early by the stop rule still tidies up, but its Logs may not show the cleanup line (Grafana stops recording at the stop). To be sure, run `cleanup.js` once: "0 left" means nothing remains.

## Settings (top of `live.js`)

| Setting | Value |
|---|---|
| Address | `https://painttradehq.co` (`-e BASE=…` to change) |
| Levels | 25, 50, 100 people at once; never more than 100 |
| Each level | 3 minutes, with a 30-second climb before it |
| Pace | one action every 3 to 5 seconds per person |
| Mix | 97 in 100 actions are a read; 3 in 100 create a client, update it and create a quote (kept small so the tidy-up fits Grafana Cloud's 10-minute limit) |
