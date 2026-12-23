# Invoice payments get their own Stripe key — SENT 23 Dec on Josh's "yes send the own key round"

Josh, 22 Dec: "just do it live". The app's `STRIPE_SECRET_KEY` is a test key in both Live and Test (his settings screenshot), and the same key runs subscription billing. `services/stripe_bootstrap.py` finds-or-creates the seven plan prices, the GST rate and a billing webhook in whatever account that key points to, at startup. So putting a live key there would switch on real plan charging, against the testing-phase terms. This small round lets invoice payments use their own key, so they can go live while subscriptions stay on test. Checked at `aa477b4`.

---

## The message for Emergent

# Invoice payments get their own Stripe key

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. It is not an answer to your "next action items".
- **Nothing under `app/employee/*` or `components/crew/*`.**
- **No stored row is rewritten.**
- **Do not run the whole suite.**
- **Never git stash.**
- **No real Stripe call. Don't touch any key's value.**

**Why:** `STRIPE_SECRET_KEY` runs both subscription billing (`billing.py`, `services/plans.py`, `services/stripe_bootstrap.py`) and invoice payments (`services/stripe_connect.py`). Josh wants invoice payments live, but plan charging must stay on test for now.

1. **`services/stripe_connect.py`** reads a new key, `STRIPE_CONNECT_SECRET_KEY`, and falls back to `STRIPE_SECRET_KEY` when it isn't set. Everything in that file uses this one key: `configured()`, `mode()`, `_client()`, and anything else in it that reads the key. Nothing else in the app reads the new key. Subscription billing and `stripe_bootstrap` stay exactly as they are.
2. **The "Test mode" tag** in Settings › Connections follows the key that invoice payments use.
3. **`.env.example`** gets one commented line for the new name. No value.
4. **Checks**, in-process through the dry-run server with the mock Stripe, TS_ only:
   - With the new key unset, everything behaves as today: the existing Stripe payments tests pass unchanged.
   - With the new key set to a fake test-shaped value different from `STRIPE_SECRET_KEY`, the Connect calls use the new key and billing still uses the old one.
   - `mode()` reads "live" for a fake `sk_live`-shaped new key, even while `STRIPE_SECRET_KEY` is a test key.

   No screen check is needed beyond the tag reading right.

## What's new

No card. Nothing changes for users.

## Rules

- This round only.
- No key, secret, account id, password or admin id in any reply or the report.
- Report: `memory/reports/stripe-live-key-report.md`.
- Save to GitHub and Publish are Josh's clicks.
