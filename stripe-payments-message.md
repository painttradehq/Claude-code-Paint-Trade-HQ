# Stripe payments on invoices — card or bank, through each business's own Stripe — SENT 22 Dec on Josh's "send"

Josh, 25 Nov / 10 Dec / 21 Dec: "now can we start wiring the strip payment to the app?" His answers, 21–22 Dec:
1. "keep the bank transfer but we want that also go throgh strip because the point of ussin strip is us to be notified whe the cleint made the payment. can it be like the client have option to chose from the bank or card?"
2. "no clenit is paying what they have been invoiced for. as the strip link is in the invoice that has been sent to cleint."
3. No Paint Trade HQ cut. Paint Trade HQ pays nothing; Stripe takes its fee from the business's own payment.
4. A business with Stripe connected doesn't show its plain BSB and account details: "ok", "yes".
5. Refunds: "can come later in the app."
6. Prototype `stripe-payments.html` (`d673d1f`): "good".
7. With "send", 22 Dec: "take the bank details off the quote too, which now i think abou it the qoute does not need the bank details at all as there is invoice always involve. so take of the quote section completely." Read as: the bank details come off every quote, for every business, on the PDF and on the client's quote page. The payment terms stay. Added as Part 4.

Checked at `4046ec0` (see `admin-remaining.md`, 21–22 Dec). Facts checked outside the code on 21 Dec:
- Stripe's virtual-account "bank transfer" isn't offered for Australian businesses.
- The Australian bank option is PayTo: real time, in Stripe Checkout, 1% + 30c capped at $3.50, default limit $10,000 a payment.
- Card surcharges have been banned since 1 Oct 2026.

Emergent can't see the prototype, so the brief describes every screen in words, using the prototype's wording.

---

## The message for Emergent

# Stripe payments on invoices — clients pay by card or from their bank, through the business's own Stripe

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. It is not an answer to your "next action items".
- **Nothing under `app/employee/*` or `components/crew/*`.**
- **No stored row is rewritten (no backfill).**
- **Do not run the whole suite.**
- **Never git stash.** You used it in B-173 to compare tests before and after. Use a separate checkout (git worktree) for any "before".
- **The app is used by other businesses too.** Nothing of one business is built into the code. Each business's own set-up is read from the app.

**The prototype:** Josh gave you `stripe-payments.html`, which you saved at `memory/specs/integrations/stripe-payments.html`. Build the screens it shows. Where this message differs from it, this message wins:
- The Connections line carries no fee figures, because Stripe changes them.
- Part 4 (quotes) isn't in the prototype.
- The Stripe page in the prototype is a placeholder; the real one is Stripe's own.

**Today:**
- The client's invoice page has been bank transfer only since Round 61b (`app/invoice/[token].tsx`, `components/invoice/v2/InvoiceDoc.tsx` "Bank transfer" card).
- `routes/invoice_payments.py` still has `POST /public/invoice/{token}/checkout` (a Stripe Checkout for the balance) and `POST /invoice-payments/webhook` (`_mark_invoice_paid`). Both run on the platform's one key (`STRIPE_SECRET_KEY`), so every business's client money would land in Paint Trade HQ's own Stripe account.
- `pay_online` in the public payload follows that platform key (`services/invoice_lines.stripe_pay_enabled`).
- The webhook handles both `checkout.session.completed` and `payment_intent.succeeded`, and records each under a different id (session id vs payment-intent id). So one payment can be counted twice.
- `routes/connected_services.py` stores a pasted Stripe `api_key` per business that nothing reads.

**Josh:**
- Each business connects its **own** Stripe. The client's money goes straight to that business.
- The client chooses **Card** or **Bank (PayTo)** and pays the invoice's balance.
- The invoice marks itself paid and the business is told.
- A business with Stripe connected no longer shows its plain BSB and account details, because a direct transfer can't tell the app.
- A business without Stripe keeps today's bank details, exactly as now.
- Paint Trade HQ takes no fee and pays nothing.
- Refunds come later. For now they're done in the business's own Stripe.

## Part 1 — each business connects its own Stripe (server)

1. **Which Stripe Connect set-up.** Use Stripe Connect with the set-up where:
   - the business has its **own full Stripe account and Dashboard**
   - **Stripe sets and collects its fees from the business directly**
   - **Paint Trade HQ pays nothing**, per payment or per account
   - **Paint Trade HQ takes no fee** (no application fee)
   - **Paint Trade HQ isn't responsible for the business's refunds, disputes or losses**

   Use Stripe's current recommended way to create or link such an account, with onboarding on Stripe's own pages. A business that already has Stripe signs in to it; a new one makes one. **If anything you find would make Paint Trade HQ pay, or carry a business's losses, stop that part and say so in the report.**
2. **Routes (admin, the business's own):**
   - **Connect:** returns Stripe's onboarding link. The return address is Settings › Connections.
   - **Status:** added to the existing connected-services read: connected yes/no, the Stripe account's display name, whether Stripe says it can take payments, and test or live (from the platform key's mode).
   - **Disconnect:** forgets the business's link to that account. It never changes the Stripe account itself.

   Who may connect or disconnect follows the Xero row's rule.
3. **Stored** on the business's connected-services record:
   - the connected account's id, name, when it was connected and by whom
   - one connection per business
4. **The old pasted `api_key`** is no longer read or shown. The stored values stay as they are.
5. **Keys and webhook:**
   - Calls on the business's behalf use the platform's key on the business's account.
   - Events from connected accounts come to a webhook verified with a new secret, `STRIPE_CONNECT_WEBHOOK_SECRET`. Use that name only; never put a value in the code, a reply or the report.
   - Subscription billing and its webhook are untouched.

## Part 2 — paying an invoice (server)

1. **`pay_online`** in the public invoice read is true only when the invoice's business has Stripe connected **and** Stripe says that account can take payments. It no longer follows the platform key.
2. **When `pay_online` is true:**
   - the public read carries **no bank details**
   - the invoice PDF has **no bank block** (`services/pdf.py` ~881, the invoice only, not the quote PDF)
3. **Checkout** (`POST /public/invoice/{token}/checkout`, body `{ "method": "card" | "payto" }`):
   - The session is made **on the business's own Stripe account** (a direct charge), with no application fee.
   - The amount is the invoice's **balance, worked out on the server**, never taken from the request. A part-paid invoice pays what is left.
   - The method opens alone: `card` brings Apple Pay and Google Pay with it; `payto` is PayTo.
   - The description and the reference the business sees in Stripe are "Invoice INV-0041 — {client}".
   - Metadata: the invoice id and the business id.
   - It's refused when the balance is 0, the invoice is draft, void or credited, or the business isn't connected.
4. **Webhook:**
   - **Events to handle:**
     - `checkout.session.completed`: record the payment only when `payment_status` is `paid`. When it's PayTo still confirming, mark the invoice "payment processing" instead.
     - `checkout.session.async_payment_succeeded`: record the payment.
     - `checkout.session.async_payment_failed`: clear "processing" and record nothing.
   - The event's connected account must be the one the invoice's business has. If it isn't, ignore the event and log it.
   - **One payment is recorded once, keyed on the PaymentIntent id.** This fixes today's double count, and the same event sent twice still records once.
5. **Recording** goes through the existing path (`_mark_invoice_paid` / `apply_payment_entry`):
   - the payment line's method is **"Card (Stripe)"** or **"Bank — PayTo (Stripe)"**, with the note "Paid online" and the PaymentIntent id as the reference
   - status becomes paid or part-paid
   - the payment is pushed to Xero, as today
   - the existing `invoice_paid` alert fires: "{client} paid {INV} · $4,840.00 · paid in full"
6. **Isolation:** every read and write carries the business's own `owner_admin_id`. One business's Stripe account is never used for another business's invoice.
7. **Limits:** the app sets no payment limit. PayTo's limit belongs to each business's Stripe account, and the business raises it with Stripe. If Stripe refuses a payment, the client sees Stripe's message and can choose the other method; nothing is recorded.
8. **Lucy and the connector:** no change. They already read payments.

## Part 3 — screens and words

1. **Settings › Connections** (`ConnectionsPage.tsx`):
   - A new section, **Payments**, after Accounting, built like `XeroRow` / `MyobRow`.
   - The section line: "Clients pay their invoice online, by card or from their bank, and the invoice marks itself paid. One connection for the whole business."
   - **Not connected:** the "Stripe" row shows "Not connected" and the button **Connect Stripe**.
   - **Connected:** "✓ Connected to {Stripe account name}'s Stripe account", with a small **Test mode** tag while the platform key is a test key, and **Disconnect**. Disconnect asks first in the app's `ConfirmModal`, as Xero's does.
   - Under the row, one plain line: "Money goes straight to your own Stripe and bank. Stripe takes its fee from each payment."
   - The page's intro line gains "and how clients pay online": "…which accounting software its invoices go to and how clients pay online."
   - On a phone, the buttons go under the text, inside the component.
2. **The client's invoice page** (`InvoiceDoc.tsx` / `app/invoice/[token].tsx`), when `pay_online` is true:
   - Under "How to pay", the Bank transfer card is replaced by **"Pay online"** with the balance on the right, and two rows:
     - **Card**: "Debit or credit card, Apple Pay or Google Pay"
     - **Bank (PayTo)**: "Approve it in your banking app"

     Each row opens the Checkout with that method.
   - Under the rows: "The money goes to {business} through Stripe, with the invoice number as the reference. This invoice shows Paid as soon as your payment goes through."
   - **Back from Stripe:** the page reads the invoice again.
     - **Paid:** the app's own "Paid in full on {date}. Thank you!", and no pay area.
     - **PayTo still confirming:** in place of Balance due, "Payment processing", with "Your bank is confirming your PayTo payment. This page shows Paid as soon as it is confirmed. Nothing more to do."
     - **Cancelled:** the page as before.
   - **When `pay_online` is false:** today's page, unchanged.
3. **The invoice PDF**, when `pay_online` is true: the bank block becomes "Pay online:" with the link to the invoice page. When false: unchanged.
4. **Email words.** These change only when the business has Stripe connected; otherwise they're unchanged.
   - In the server's default text (`routes/invoices.py` ~640) and in `utils/sendWords.ts` (the first send and the reminder), the bank-transfer sentence becomes **"You can pay it online by card or from your bank at the link below."**
   - The email button reads **"View and pay invoice ›"** instead of "View Invoice ›".
   - The automatic reminder's "You can pay online here" stays.
5. **The admin invoice page:** nothing new to build. Check that a Stripe payment shows the method line and "Paid online", the Paid status and the alert.

## Part 4 — quotes no longer show bank details (every business)

Josh: a quote doesn't need bank details, because payment always goes through an invoice. This applies to every business, with or without Stripe. **The payment terms (milestones) stay.** Only the bank details go.

1. **Quote PDF** (`services/pdf.py` `_payment_bank` ~595):
   - The bank block ("BANK DETAILS", account name, BSB, account number, reference) goes. The payment terms take the section's full width.
   - The section's heading "Payment terms & details" becomes **"Payment terms"**.
2. **The client's quote page** (`components/estimate/v2/ClientDoc.tsx` ~84, the `payment-bank` section): the "Bank details" column goes. "Payment terms" stays.
3. **Quote setup › PDF** section list:
   - `components/settings/pdf/pdfSections.ts`: "Payment terms & bank details" becomes **"Payment terms"**, and its description is "Milestones from the Pricing & payment tab."
   - `components/estimates/QsPdfTab.tsx` gets the same description.
   - The section's id `payment-bank` stays as it is, because stored layouts use it.
4. **Bank details still show on invoices for businesses without Stripe**, and they're still edited in Invoices › Invoice setup › Numbering & payment. Nothing else reads them from a quote.

## Checks

**Restart the preview's front end before any on-screen check. One dev server at a time.** No CSS keyed on data-testid, no `!important`, no `:has()`. Phone layout goes inside the components (usePhone / phoneKit).

**Stripe is faked in the checks.** No real network calls. Build the onboarding, Checkout and webhook events from Stripe's documented shapes.
- Don't switch anything on in any Stripe Dashboard.
- Make a real test-mode call only if Connect is already on for the preview's test key. If it isn't, say so, and list what Josh must switch on in his own Stripe Dashboard, for test and later for live: the setting names and the webhook events to subscribe. **No keys.**
- Test keys only in the preview. Going live is Josh's call.

**In-process, through the dry-run server, with two TS_ businesses (A connected, B not):**
1. **Connect and disconnect:** A connects, and the status shows connected, the name and Test mode. Disconnect clears it. B is untouched throughout.
2. **What changes, and what doesn't:**
   - A's invoice: `pay_online` is true and there are no bank details in the read; the PDF has the Pay online link and no BSB; the email's words and button change.
   - B's invoice: the read, the PDF and the email are byte-for-byte as before.
3. **Checkout:** card makes a session on A's account for the balance, card only, with no fee. PayTo does the same with payto only. A part-paid invoice asks for the remainder.
4. **Card paid:**
   - the invoice is paid, with one "Card (Stripe)" line
   - the alert fires and the Xero push is queued
   - the same event twice records once
   - `checkout.session.completed` plus `payment_intent.succeeded` for one payment records once
5. **PayTo:**
   - completed but unpaid → "processing", nothing recorded
   - async succeeded → paid, with "Bank — PayTo (Stripe)"
   - async failed → nothing recorded, and the pay area is back
6. **Wrong account:** an event from an account that isn't A's, for A's invoice, is ignored and logged.
7. **Refusals:** checkout is refused for a paid invoice, a draft and a void invoice, and for B.
8. **Quotes:** a quote PDF and the client's quote page, for both A and B, have Payment terms and no bank details. The section list reads "Payment terms".

**On screen, TS_ only, at 1440 and 390:**
- **Client page with Stripe on:** the pay area, processing, and paid.
- **Client page with Stripe off:** unchanged.
- **Settings › Connections:** not connected and connected.
- **Admin invoice:** after a faked card payment.
- **Quotes:** the client's quote page, and the quote PDF printed, each showing Payment terms with no bank details.

"Before" pictures come from a git worktree. Other pages must not change by a pixel.

## What's new

Draft line (do not publish): **"Online payments: connect your own Stripe in Settings › Connections and clients can pay your invoices by card or straight from their bank — the invoice marks itself paid and you're told. Quotes no longer show bank details; how to pay is on the invoice."** Write it to the draft by the card's id, read back before and after, and touch nothing else.

## Rules

- This round only — nothing from your own suggestion list.
- No notices or banners.
- No key, secret, account id, password or admin id in any reply or the report.
- Report: `memory/reports/stripe-payments-report.md`.
- Save to GitHub and Publish are Josh's clicks.
