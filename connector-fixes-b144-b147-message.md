# Connector fixes — B-144 to B-147 (the 15–16 Dec connector bugs) — SENT 16 Dec 06:54 UTC (Josh: "check this bugs if they legit fix them")

**Numbering corrected 16 Dec ~07:50 UTC:** B-144 – B-151 were already used on 12 Dec (rounds 3, 3b and 4 — the earlier check here missed them), so these four are **B-152 – B-155** (B-144 → B-152, B-145 → B-153, B-146 → B-154, B-147 → B-155). The message went to Emergent as B-144 – B-147 and its commits carry those labels; nothing to change there. Next free: B-156.

Josh, 16 Dec, pasted "PTHQ bugs – 15 Dec 2026" (found by another Claude session building EST-0064 through the Claude connector, numbered there B-137 – B-140): **"check this bugs if they legit fix them"**. Those numbers are already used here (B-137 credit notes … B-143 the Invoices list), so they are **B-144 – B-147** in these notes and in the message. All four checked from the code at `d415d05` (GitHub `main`; round 10, not yet on GitHub, changes only the builder's front end) — **all four are real.** His account was not read.

- **B-144 (their B-137) — a Library line sent with its own `rate` shows the rate but is priced at $0. Confirmed.** `_resolve_quote_lines` (`services/connector_tools.py` ~502) makes the line `kind: "library"` with the Library snapshot and leaves the sent `rate` on it; the server prices a Library line only from `rate_override`, else the snapshot's coat rate (`services/estimate_lines.py` `library_rate` / `line_rate`) — `rate` is never read for a Library line. The item had no coat rate, so the line came to $0 while `get_estimates` echoed the stored `rate: 45`. The builder itself writes a Library line's own price as `rate_override`.
- **B-145 (their B-138) — `get_estimates` shows no price for Library lines. Confirmed, and worse than reported.** Its `line_items` (~158) carry only `line_id, name, area, area_id, qty, unit, rate, optional`, and `rate` is the stored `rate` key — null on every Library and task line; the line's own price (`rate_override`), its Library item, kind, coats, paint, colour, notes are not returned. `update_quote` replaces the whole line list (the save in `routes/estimates.py` `update_estimate` takes the lines as sent), so **a connector that reads a quote and saves it back drops every builder-only price — and, because a line sent without `library_item_id` / `library` / `task` is stored as a custom line (B-132), its Library lines come back as custom lines with no rate ($0).** `get_estimates` returns `line_id`, while `update_quote` reads `id` — sent back as `line_id`, the line is warned about and gets a new id.
- **B-146 (their B-139) — `update_quote` takes any keys in `jobAddressDetails` with no warning. Confirmed.** The tool's schema says only `{"type": "object"}`; `connector_quote_keys.normalise` checks area and line keys only; the quote stores the street as `address`. `{street, suburb, state, postcode}` was saved as sent — no `address` in it.
- **B-147 (their B-140) — the connector can't link invoice lines to variations. Confirmed — a double-billing risk.** The app links an invoice line to a variation by `source_line_id: "variation:<id>"` (`services/invoice_lines.py` ~393–436, `routes/projects.py` ~251, `routes/invoices.py` ~294 / 787). `w_update_invoice` (~756) passes the lines through as sent, so `variation_id` is stored and never read: `get_invoices` shows `linked_to: null`, `get_projects` lists the four as open with `draft_invoice_id: null`, and once INV-0032 is sent they still count as not invoiced, so the next stage / final invoice can offer them again.
- **On the live account now (not touched from here):** INV-0032 (job 20 Convention Centre Place, EST-0043) has its four variation lines unlinked. After the fix is published, saving its lines once more through the connector with `variation_id` on each links them; until then do not add those variations to another invoice.

---

## The message for Emergent

# Connector fixes — B-144 to B-147

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word ("check these bugs; if they are real, fix them"). Four faults in the Claude connector, found by another Claude session while building a quote; each checked here in the code and confirmed. **Server only — `services/connector_tools.py`, `services/connector_quote_keys.py` and their tests; one commit per part, four parts.** It is not an answer to any other open point of yours or to your "next action items". **No screen changes. Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten — no backfill. Do not run the whole suite.** The numbers B-144 – B-147 are this chat's (the finder called them B-137 – B-140, which are already used).

## Part 1 — B-144: a Library line sent with its own `rate` is priced at that rate

Today `_resolve_quote_lines` makes a `library_item_id` line a Library line and leaves the sent `rate` on it; a Library line is priced from `rate_override`, else the Library's coat rate (`services/estimate_lines.py` `library_rate`) — `rate` is never read. Seen: an item with no coat rate, sent with `rate: 45` and `qty: 10`, showed `rate: 45` and added $0.
1. On a **Library or task line** (`library_item_id`, `library` or `task` sent, or `kind` library / repair), a `rate` sent **becomes the line's own price, `rate_override`** — as typing the rate on that line in the builder does. The Library item is not changed.
2. When the `rate` sent **equals** the rate the Library gives that line (its coats, primer, prep), it is **not** made an own price — the line stays priced from the Library (so a quote read and saved back does not freeze every Library rate).
3. Both `rate` and `rate_override` sent and different: `rate_override` wins, and a warning says so.
4. Each line this happens to is said under `extra.warnings` in plain words, e.g. "lines[3] (Feature · timber cladding): rate 45 saved as this line's own price; the Library item is unchanged."
5. A Library line that ends with **no price at all** (no own price, no Library rate for its coats) is said too: "… has no rate — it adds $0 until it has one."

## Part 2 — B-145: `get_estimates` shows what each line is charged, and a quote read and saved back keeps its lines

Today the one-quote read returns `line_id, name, area, area_id, qty, unit, rate, optional`; `rate` is the stored key, null on every Library and task line. `update_quote` replaces the whole line list, and a line sent without `library_item_id` / `library` / `task` is stored as a custom line — so reading a quote and saving it back turns its Library lines into $0 custom lines and drops any price set in the builder.
1. **The one-quote read (`get_estimates` with `id`), each line adds:** `kind` (custom / library / task), `library_item_id` (from the line's Library snapshot) or the task's id, `coats`, `qty_auto` and the quantity actually charged (`qty_charged`, the measured one when the line measures itself), **`rate` = what one unit is charged** (the server's own `line_rate`; null only when the line has no price), **`own_rate`** (the line's `rate_override`, null when the price comes from the Library or the task), **`rate_from`** ("this line" / "Library" / "task" / "custom line"), **`total`** (the line as priced), `notes`, `note_show_on_quote`. The existing keys stay.
2. **`update_quote` accepts `line_id` as the line's `id`**, and `own_rate` as `rate_override` — so a line read can be sent back as read.
3. **A line sent with the `id` (or `line_id`) of a line already on the quote keeps every stored key the call does not send** — its Library snapshot, own price, coats, primer, prep, paint, colour, product, notes, photo. A key sent as `null` clears it. A line with a new or no id is built as today. Lines not sent are removed, as today.
4. The tool's description says this in one line: "Send a line with its `line_id` to change only the keys you send; send each line you want to keep — lines not sent are removed."

## Part 3 — B-146: the job address keys

Today `jobAddressDetails` is any object; the quote's street is `address`; `{street, suburb, state, postcode}` saved with no `address` and no warning.
1. `jobAddressDetails` takes **`address`, `suburb`, `state`, `postcode`**; **`street` is accepted as `address`** (as `note` is for `notes`).
2. Any other key comes back under `extra.warnings`: "jobAddressDetails: street_name — not a field; the job address is {address, suburb, state, postcode}."
3. **Keys not sent keep their stored value** (sending only `postcode` does not wipe the street). When `address` changes, the stored map point is treated the way the builder's Job address pop-up treats a street typed by hand.
4. The tool's schema lists the four keys.

## Part 4 — B-147: invoice lines linked to approved variations

Today the app links an invoice line to a variation by `source_line_id: "variation:<id>"`; `update_invoice` stores lines as sent, so a `variation_id` on a line is kept but never read — `get_invoices` shows `linked_to: null`, `get_projects` still lists the variation as open with no draft invoice, and the next stage or final invoice can offer it again (double billing).
1. **`update_invoice` lines accept `variation_id`.** When the invoice belongs to a job and that variation is **approved** on that job, the line is linked exactly as a line the app adds itself (`source_line_id: "variation:<id>"`); the line's own name, amount and GST are kept as sent.
2. **Refused, in plain words, changing nothing:** a variation not on this invoice's job, one not approved, or one already on another invoice that is not credited or cancelled ("Variation 'Extra skirting' is already on INV-0029").
3. A line sent back with its `id` keeps its link (as Part 2 for quotes); `get_invoices` shows `linked_to: {variation_id}` for it; `get_projects` shows the draft invoice's id beside the variation while that invoice is a draft (`draft_invoice_id`, as the job page already does for lines the app adds) and stops listing it as open once the invoice is raised.
4. Unknown keys on an `update_invoice` line come back under `extra.warnings`, as `update_quote` does.
5. The tool's description adds: "a line may carry `variation_id` to bill an approved variation of the invoice's job."

## Checks

**In-process, through the dry-run server, TS_ only** — new tests next to `tests/test_fixk_connector_quote_keys.py` / `tests/test_bugs_dec_connector.py`:
- B-144: a Library item with no coat rate; `update_quote` with `library_item_id`, `qty: 10`, `rate: 45` → the line is $450, the subtotal rises by $450, the warning is there, the Library item unchanged; the same with `rate` equal to the Library's rate → no own price, no warning; a Library line with no price → the "$0" warning.
- B-145: a TS_ quote with a Library line given an own price by a builder-style save (`rate_override`), a task line and a custom line → `get_estimates` returns `rate`, `own_rate`, `rate_from`, `total`, `library_item_id` correctly; send every line back exactly as read (with `line_id`) → the subtotal and every line's price unchanged, the Library line still a Library line; send one line with only its `line_id` and `qty` → only its quantity changes.
- B-146: `{street, suburb, state, postcode}` → `address` saved, no warning; `{postcode}` alone → the street kept; `{street_name}` → a warning.
- B-147: a TS_ job from an accepted quote with two approved variations and one draft; a custom invoice; `update_invoice` with `variation_id` on two lines → `get_invoices` shows both linked; `get_projects` shows the draft's id beside both; once that invoice is raised (as the app raises it), they are no longer open and the next stage invoice does not offer them; the draft variation, a variation of another job, and one already on another invoice → each refused with its sentence, nothing changed.
- The existing connector tests still pass (`test_fixj_connector.py`, `test_fixk_connector_quote_keys.py`, `test_bugs_b129_b132.py`, `test_bugs_dec_connector.py`, `test_r98_connector.py`).

**On screen:** none needed — no screen changes. The harness worker runs no job.

## What's new

Add one Draft card, "The Claude connector keeps your prices": "Through the Claude connector, a line's own price is kept and shown, a quote read and saved back keeps its Library lines, the job address takes the street as you'd expect, and invoice lines can bill an approved variation so it is never billed twice." Draft only.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/connector-fixes-b144-b147-report.md`. Save to GitHub and Publish are Josh's clicks.
