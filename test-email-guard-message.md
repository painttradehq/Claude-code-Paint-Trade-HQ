# A made-up test address is never handed to the email provider — SENT to Emergent 10 Dec ~02:13 UTC on Josh's "send"

Asked three times on 9–10 Dec: "do you want the app to refuse to send to made-up test addresses? That would stop the bounces whatever Emergent does." Josh, 10 Dec, to a message whose only open items were this and the paint question: **"send"**. Taken as yes to both; said to him, with what each does, before the second one goes.

## What was found (9 Dec, the email provider's log, read on Josh's "check")

- Test runs reached the real email account at least four times since 28 Nov (28 Nov, 3 Dec, 4 Dec, 8 Dec): welcome emails, quote emails and tester invites to made-up addresses (`…@test.pthq.local`, `…@ts-pthq.example`) — every one **bounced**. Of the 40 most recent emails on the account, 16 were such bounces. The same account sends Josh's real invoices and client emails.
- Each time the cause was a test seed that ran through the preview server instead of the dry-run server (the 8 Dec one was reported by Emergent; the earlier ones never were).

## What the code shows (app repo `9c5793e`, read-only)

- Email leaves the app three ways: `services/email.py` `send_email` (the "emergent" provider by HTTP, or `_send_via_resend`), direct `resend.Emails.send(params)` calls (`routes/estimate_send.py`, `routes/invoices.py`, `routes/variations.py`, `routes/project_photos.py`, `routes/customers.py`), and `services/tester_access.py` `deliver`.
- The only guard is the test runner's own `OUTBOUND_DRY_RUN=1`, which replaces `resend.Emails.send` — it is not set on the preview server, which is how the bounces happened.

## Choices made

1. **Reserved domains only** — the ones that can never receive mail: anything ending `.test`, `.example`, `.invalid`, `.localhost`, `.local`, and `example.com`, `example.net`, `example.org`. Nothing a real customer can have.
2. **Dropped quietly, the step carries on** — as it does today when such an email "sends" and bounces. No new message to the user.
3. **Every environment** — the preview and the published app.
4. **Not in this round:** the "Tester joined" notice that lands in Josh's own inbox when a test business signs up (it goes to a real address).

---

## The message for Emergent

# A made-up test address is never handed to the email provider

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. One small round, one commit for the code, one short report. No prototype — nothing is drawn. It is not an answer to any open point of yours or to your "next action items"; change nothing for those.

**Why:** the email provider's log shows test emails reaching Josh's real email account four times since 28 Nov — welcome emails, quote emails and tester invites to `…@test.pthq.local` and `…@ts-pthq.example`, every one bounced. Sixteen of the account's last forty emails were such bounces, on the account that sends his real invoices. Each time a test seed had run through the preview server. This round makes the app itself refuse those addresses, whatever a test run does.

**Nothing under `app/employee/*` or `components/crew/*`. Not touched: what any screen accepts as an email address, any email's words, SMS, push, the dry run. No stored row is rewritten.**

## The rule

1. **An address on a reserved test domain is never handed to an email provider.** Reserved: a domain ending `.test`, `.example`, `.invalid`, `.localhost` or `.local`, and `example.com`, `example.net`, `example.org` (and anything under them). Any case; with or without a display name around the address.
2. **Every way an email leaves the app** — `services/email.py` `send_email` on both providers, every direct `resend.Emails.send` call, `services/tester_access.py` `deliver`, and any other you find. One rule in one place; name each sender it covers in the report.
3. **Such recipients are taken out of `to`, `cc` and `bcc`.** With a real recipient left, the email goes to the real ones. With none left, nothing is handed to the provider and the sender gets the answer the dry run gives — an id that says it was not sent — so **the step that asked for the email carries on exactly as it does today**: a quote is still marked sent, a signup still completes.
4. **One log line each time:** "email not sent — reserved test address", with the address's domain and the subject. No notice to the user.
5. **Every environment** — the preview server and the published app. It sits beside the dry run and does not replace it.
6. **A reply-to or From address is not touched.**

## Checks

**In-process — the provider's send is replaced by a recorder in every test; nothing is handed to a real provider:**
- **Show it first:** with the recorder in place and the code as it stands, a quote email to a `@ts-pthq.example` address and a welcome email to a `@test.pthq.local` address both reach the recorder;
- after the change: neither reaches it; the quote is still marked sent and the signup still completes; the log line is written;
- an email to one real-looking address and one reserved address → the recorder gets the real one only;
- `Name <someone@ts-pthq.example>` and `SOMEONE@EXAMPLE.COM` → not sent; `someone@example.com.au`, `someone@examplepainting.com`, `someone@localbuilder.com.au` → sent (they are not reserved);
- each sender in rule 2 is covered — one test per way out;
- with `OUTBOUND_DRY_RUN=1` the dry run behaves as before.

**No on-screen part.**

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/test-email-guard-report.md` — the "show it first" result at the top, and the list of senders covered. **No What's new card** — nothing a customer sees changes. Save to GitHub and Publish are Josh's clicks.
