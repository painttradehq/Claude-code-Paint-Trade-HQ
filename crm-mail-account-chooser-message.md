# Connect email: Google always asks which account — SENT 30 Nov 04:06 UTC as Job 3 of `four-jobs-30-nov-message.md`, on Josh's word

Josh, 30 Nov, with a screenshot of Google's "Access blocked: This app's request is invalid · Error 400: redirect_uri_mismatch", the account shown `software@…`: "In the CRM, trying to connect my work email that is for my painting, and this comes. Note that the CRM (Google Workspace) needs to be connected to painting@… and not PTHQ."

## What the code shows (app repo `59944df`)

Two separate things.

1. **The error is not a code fault.** `routes/comms.py` `inbox_connect` sends Google the return address `{APP_PUBLIC_URL}/api/comms/inbox/callback/gmail`, on the same Google client as Drive and Calendar (`GOOGLE_CLIENT_ID`, else `GOOGLE_DRIVE_CLIENT_ID`). On 22 Oct four return addresses were registered on that client — Drive and Calendar, preview and live (`platform-steps.md` §4). The CRM's was not among them, so Google refuses it. **Josh's step, in Google Cloud:** add the two addresses now written into `platform-steps.md` §4, and enable the Gmail API. No round is needed for this.
2. **The wrong account is the app's.** The address on Google's page is the Google account that browser was signed in to. The app asks Google for `prompt=consent` only, so when one account is signed in Google uses it without asking. Whatever account agrees is the one the CRM stores (`inbox_callback` reads the address from Gmail's own profile). The fix is to ask Google to show its account chooser every time.

No prototype: the only screen that changes is Google's own.

---

## The message for Emergent

# Connect email: Google always asks which account

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat. A very small round of its own, one at a time. It is not an answer to your audit and review questions; change nothing for them.

Josh connected the CRM's email and Google went straight to the account his browser was signed in to — the wrong one — without asking.

**The change** — `routes/comms.py`, `inbox_connect`, the Gmail link only: `prompt` becomes `consent select_account`, so Google shows its "Choose an account" page every time, whatever is signed in. Nothing else in the link changes: the same client, scopes, return address and state.

**Not changed:** the callback, what is stored, the Microsoft link, the Drive and Calendar links, any screen of the app. Nothing under `app/employee/*`.

## Checks

1. Pure: the link `GET /comms/inbox/connect/gmail` returns carries `prompt=consent select_account` (URL-encoded) and is otherwise the same as before, parameter for parameter.
2. The Microsoft link, the Drive link and the Calendar link are the same before and after.
3. No real Google sign-in is run — say so in the report.

## Rules

This change only — nothing from your own suggestion list, nothing from the audit or the review. No key, secret, client id or admin id in any reply. Report: three lines at the end of your reply. No What's new card — nothing in the app's own screens changes. Save to GitHub and Publish are Josh's clicks.
