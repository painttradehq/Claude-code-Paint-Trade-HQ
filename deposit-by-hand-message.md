# Deposit invoice by hand after acceptance, with a question in three places — SENT 20 Dec on Josh's "send all"

Josh, 20 Dec: "by accepting the quote there is deposit payment and the project details page is created in auto mode, let's change it — the project detail page should be still in auto but the deposit invoice should become manual. When the client accepts the quote we will get the notification through morning briefing and in the pay attention in the project details page that is asking if user wants to create the deposit invoice." His answers: **"1. both. 2. there should be no switch"**; and **"auto invoicing refers to auto creation which we still have, the only change is the app now asks if the invoice wants to be created instead of not asking, that's all."** Checked at `067c48f` (see `admin-remaining.md`, 20 Dec ~03:25 – 03:35). He said "send all" without a prototype, so the brief says exactly where each piece goes and uses the app's existing rows and styles. The job page question goes inside the existing **Linked records** card (not a banner — his no-banners rule).

---

## The message for Emergent

# Deposit invoice by hand after acceptance — the app asks first

**Start this after the optional-items round is finished and reported.**

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. It is not an answer to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten — no backfill; unsent deposit drafts that were already made stay as they are. Do not run the whole suite.**

**Today:** when a quote is accepted (the client's Accept, or Mark as › Accepted), the job is made by itself (`job_for_quote`, which stays). `services/invoice_lines.deposit_draft_on_accept` also raises the deposit as an unsent draft. That happens once per quote, only when the quote has no invoice, only on plans with `auto_invoicing`, and only while Quote setup › Pricing's switch "Create the deposit invoice when a client accepts (as a draft for you to send)" (`auto_deposit_prompt`) is on. It's called from `routes/estimate_send.py` ~641 and `routes/estimates.py` ~501.

**Josh:** the job is still made by itself, but **the deposit invoice is never made without asking.** The app asks in three places: the morning briefing, Live Projects' "Needs attention" and the job page. One tap makes the deposit invoice. **There is no switch.** "Auto-invoicing" stays on the plans as it is: it still means the app makes the invoice, now when he says yes. The plans that had the automatic draft get the question. Starter stays as it is today: it gets no question and can still make an invoice by hand.

## Part 1 — server

1. **On acceptance, no deposit draft:** take the `deposit_draft_on_accept` calls out of both acceptance paths.
   - The B-114 path in `routes/estimates.py` stays: when a quote that went back to draft is accepted again, it puts back the deposit draft that Reset to draft archived. That draft was there before.
   - `auto_deposit_prompt` is no longer read. Leave the stored values alone.
2. **One rule, "deposit not asked yet", in one function.** It's true when all of these hold:
   - the business's plan has `auto_invoicing`
   - the quote is accepted and isn't being revised
   - the quote's frozen payment schedule has a deposit stage above 0%
   - the quote has **no invoice that isn't archived or credited** (the same test `deposit_draft_on_accept` used)
   - the quote has a job, and the job isn't archived, Done or Invoiced
   - the job isn't marked `deposit_skipped`

   The briefing, the job list and the job page all use this one function.
3. **The job's read (`GET /projects/{id}`) and the jobs list** carry `deposit_ask`: either null, or `{ "pct": 50, "amount": 1813.55, "gst_on_top": true, "accepted_at": … }`. The amount is the deposit as the deposit invoice would print it.
4. **"No deposit for this job":** a small route sets `deposit_skipped: true` on the job (written only on that tap). It adds a line to the job's activity: "No deposit invoice for this job — set by {name}".
5. **Morning briefing** (`dashboard_home.brief_v2`): one "needs you" item per job where the rule is true, priority 2, after overdue invoices: **"{client} accepted {EST-0062} — create the deposit invoice? 50% · $1,813.55 + GST"**, with the action **"Open job"** → `/admin/project/{id}`. It goes once the rule is false. The usual "done" tick works as for every item.

## Part 2 — screens

1. **Live Projects** (`app/admin/projects.tsx` `derive`): a new warning flag, `{ key: 'deposit', cls: 'warning', text: 'Accepted · no deposit invoice yet' }`, when the job's `deposit_ask` is set. The job then shows under "Needs attention" like the other flags. Nothing else on the page changes.
2. **Job page, Linked records card** (`app/admin/project/[id].tsx` ~166): when `deposit_ask` is set, the "No invoice yet" row is replaced by a row in the same style:
   - icon `receipt-outline`, title **"Deposit invoice not made yet"**, under it **"50% · $1,813.55 + GST · {client} accepted on {date}"**
   - on its right, two buttons in the page's existing small-button style: **"Create deposit invoice"** and **"No deposit"**.

   **Create** calls `POST /invoices/from-estimate/{estimate_id}` with `{ kind: "milestone", milestone: 0 }` and opens the new draft, as the other invoice rows open. **No deposit** calls the route in Part 1.4, and then the card goes back to "No invoice yet". On a phone the two buttons go under the text, inside the component.
3. **Quote setup › Pricing** (`components/estimates/QsPricingTab.tsx` ~65): the switch row goes, along with its locked copy. The `PlanCard feature="auto_invoicing"` stays where it is for plans without it. Nothing else on that tab moves.

## Checks

**Restart the preview's front end before any on-screen check. One dev server at a time.** No CSS keyed on data-testid, no `!important`, no `:has()`.

**In-process, through the dry-run server, TS_ only:**
- A TS_ quote with a 50% deposit, accepted by the client link: the job is made, and **no invoice** is made.
- The briefing has the item, the jobs list and job read carry `deposit_ask`, and the flag shows.
- **Create** makes one milestone-0 draft, and the item, flag and row all go.
- On a second TS_ job, **No deposit** sets `deposit_skipped`, writes the activity line, and everything goes.
- A quote with a 0% deposit asks nothing. A Starter TS_ business asks nothing. A job already Done asks nothing.
- Mark as › Accepted behaves the same as the client link.
- Re-accepting a revised quote still puts back the draft that Reset to draft archived (B-114).
- Update the existing tests that expect the automatic draft (Round 51 and the deposit tests), and name each one in the report.

**On screen, TS_ business only:**
- Live Projects at 1440 and 390: the job under Needs attention with the flag.
- The job page at 1440 and 390: the Linked records row and both buttons.
- Quote setup › Pricing at 1440: the switch gone.
- Take "before" pictures from a separate checkout (git worktree), never git stash.
- Other pages must not change by a pixel.

## What's new

Draft line (do not publish): **"Deposit invoices: when a client accepts, the app now asks before making the deposit invoice — on the job page, in Needs attention and in the morning briefing."** Write it to the draft by the card's id, read back before and after, and touch nothing else.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/deposit-by-hand-report.md`. Save to GitHub and Publish are Josh's clicks.
