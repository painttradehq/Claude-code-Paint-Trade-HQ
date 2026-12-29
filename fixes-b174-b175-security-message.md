# Fixes round — B-174, B-175 and the 22 Dec security findings — SENT 29 Dec 08:21 UTC on Josh's "yes write up the fixes round and send"

Parking lot 43, 44, 45. Read at GitHub `main` `e7116b9`.

---

## The message for Emergent

# Fixes round: B-174 (old accepted quotes can't be saved), B-175 (a Stripe payment left unmarked) and your 22 Dec security findings

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

From the admin chat, on Josh's word ("yes write up the fixes round and send"). Read at **GitHub `main` `e7116b9`** (= your `46607011` + the Save).

- **Nothing under `app/employee/*` or `components/crew/*`.**
- **No backfill:** no stored quote, invoice or event is rewritten.
- **No call to stripe.com:** use the in-memory Stripe the tests already use (`STRIPE_CONNECT_MOCK=1`, tests only).
- **Never git stash.**

## 1. B-174 — an old accepted quote can't be saved at all

**What happens:** an accepted quote stored in the old shape (made before the area builder) refuses every save, even a date change. Quotes made in the current builder are fine.

**The likely cause — confirm it before you change anything:**
- `services/estimate_lines.py` `migrate_estimate` gives an old area with no id a fresh `uuid4` on every read (line 265: `aid = a.get("id") or str(uuid.uuid4())`). Check whether the old-line helpers also make fresh line ids.
- So the quote the builder opened and the stored quote, migrated again by `services/quote_guard.py` `content_signature`, carry different area and line ids. The lock sees a change.

**Steps:**
1. **Reproduce it first.** Use a TS_ accepted quote seeded in the old shape: `areas` with substrates and no ids, plus `lineItems`. Open it, change only the start date, and save.
   - **If it saves today, stop this item.** Say so and add the test from step 3 anyway.
2. **The fix:** the ids `migrate_estimate` makes for an old quote must be the same on every read, worked out from the quote's id and the area's or line's position, for example `f"{est_id}-a{i}"`.
   - Leave alone anything that already has an id, and quotes already in the new shape.
   - Stored rows stay as they are. The new shape is written only by the next save, as today.
3. **Tests**, new `backend/tests/test_b174_old_quote_save.py`:
   - The old-shape accepted TS_ quote saves a date change.
   - Reading it twice gives the same area and line ids.
   - A real change to a line's words or money on it is still refused by the lock, with today's message.
   - A quote in the new shape reads exactly as before.

## 2. B-175 — a Stripe payment can be left unmarked

**What happens:** `routes/invoice_payments.py` `invoice_payments_webhook` writes the event id into `stripe_events` in a `finally` (line 120), even when recording the payment fails part-way. Stripe's retry is then answered "duplicate", and the invoice stays unpaid. The money is in the business's Stripe; only the invoice isn't marked.

**The fix:**
- Write the event id **only after** the event was handled without error.
- If handling raises, log it (no secrets, no card details) and answer **500**, so Stripe retries.
- Two deliveries at once must not both record. Keep today's once-only recording by PaymentIntent id, and make the event-id write ignore a duplicate-key error.
- Signature checks, the account match and everything else stay as they are.

**Tests**, new `backend/tests/test_b175_webhook_retry.py`, against the in-memory Stripe:
- Recording fails once (raise inside the recording step, in-process) → the answer is 500 and no `stripe_events` row is written.
- Stripe sends the same event again → the invoice is marked paid once, with one payment.
- A third delivery → "duplicate", still one payment.
- A bad signature → 400, as today.

## 3. Your 22 Dec security findings

These are the five from your read-only audit of 22 Dec, as you reported them.

**Medium — PDF images.** WeasyPrint fetches every image address in the PDF HTML (logo, presentation photos) itself, without `services/safe_fetch.py`. A signed-in owner could therefore make the server fetch an internal address. This covers `services/pdf.py`, every `HTML(string=…)`: lines 280, 1089, 1115, and any others you find.

**The fix:** give every `HTML(...)` a `url_fetcher`:
- `data:` addresses and the app's own blob addresses work as today.
- Any other address is allowed only if it passes `safe_fetch.check_url` / `assert_public`, and is fetched through the safe path, with a size and time cap.
- Anything refused prints as no image. It never makes the PDF fail.

**Tests:**
- A PDF with images at `http://127.0.0.1/…`, `http://169.254.169.254/…` and `file:///etc/hostname` → the PDF still prints and none of them is fetched.
- A logo and a presentation photo stored in the app still print.
- Today's PDF tests still pass.

**Low — test mocks in production.** `server.py` lines 1407–1418 mount `MYOB_MOCK`, `PLACES_MOCK`, `STRIPE_CONNECT_MOCK` and `XERO_MOCK` whenever the flag is `1`.
- Also refuse to mount any of them when the app runs in production. Use the app's existing way of telling production apart, and say which one you used.
- If there isn't one, report that and don't invent one.

**Low — connector key compare.** `routes/mcp_server.py` `_authorized` compares with `tok == key` → use `hmac.compare_digest`. Behaviour otherwise unchanged.

**Low — CORS fallback.** `server.py` ~line 1751 falls back to `["*"]` when both `CORS_ORIGINS` and `APP_PUBLIC_URL` are empty.
- First check, **without printing any values**, that both preview and production set one of them.
- If both do, change the fallback to no cross-origin access: an empty list, with a warning in the log.
- If either relies on the fallback, leave it and tell me.

**Low — `backend/.env` in bundles.** Confirm it is in no build output or deploy bundle you can see: the front-end build, any Docker or bundle ignore file. `.gitignore` already has it.
- Add an ignore line only where one is missing.
- **Never open, print or copy the file's contents.**

## Checks

- Run the new test files plus the existing quote-lock, invoice-payment, PDF and connector test files against the dry-run server, and give the counts. No full suite needed.
- Run `tsc` (nothing on the front end should change).
- **On screen** (1440 and 390, TS_ on the dry-run server): the old-shape accepted TS_ quote opens in the builder, takes a date change, saves, and shows the date after a reload.
- Remove every row you seeded.

## What's New

**No new card:** these are fixes. Read the current draft back and confirm it is unchanged. **Do not publish.**

## Rules

- **Screens:** no notices or banners.
- **Nothing from your suggestion list.** Nothing outside this brief.
- **No key, password, admin id or `.env` value** in any reply or file.
- **Commit** only the files these fixes touch, the new tests, and the report: `memory/reports/fixes-b174-b175-security-report.md`.
- **Save to GitHub and Publish are Josh's clicks.**
