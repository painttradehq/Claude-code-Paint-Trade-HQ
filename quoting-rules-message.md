# Quoting rules — one place each business writes its own, read by Lucy and the connector with the business's own set-up (B-172) — SENT 21 Dec on Josh's "send all"

Josh, 20–21 Dec (the other Claude's "B-148 – Quoting rule", now with 12b / 12c and tests 4b / 4c) and his answers on 21 Dec:
- **The numbers are his set-up, not app defaults.** GST on top, $85/h, 20% overhead and the card rates are his Quote setup and Library. Lucy and the connector must **read each business's own set-up from the app**: "this software isn't just mine and it will be used with many other companies."
- **A separate "Quoting rules" box in Quote setup.** Lucy reads it every time she builds or changes a quote. Claude reads it through a new connector tool, and every quote tool points to it. No numbers in the written rules.
- **Rule 3:** the connector and Lucy leave an unpriced line unpriced and say so.
- **Rule 9** (one-off price) and **rule 19** (Lucy never sends) are already done.
- **Rule 10:** reading first and sending each line back with its `line_id` (built in B-153). **No "changed by hand" mark.**

**Checked at `067c48f`:**
- Quote setup has four tabs: Pricing & payment, Terms, Quote PDF, Presentation (`components/estimates/QuoteSetupPanel.tsx`). Pricing saves to `PUT /admin/profile/estimate-defaults`.
- **The connector has no read of Quote setup.** It also **can't read Library items** (the coat-rate cards, `library_variants`, created and changed by `create_library_item` / `update_library_item`). Only `get_library_tasks` reads.
- Lucy uses the same connector tools, so **today neither Lucy nor Claude can read a business's own rates and settings.**
- Lucy's Standing instructions reach Lucy only (`ai_prompt.ai_instruction_block`).

Standing rule (21 Dec): the app is for other businesses too. Nothing of Josh's goes into the code, sample text or placeholders.

---

## The message for Emergent

# Quoting rules — each business writes its own; Lucy and the connector read them with the business's own set-up

**Start this after the deposit round's What's new line (the message before this one) is written.**

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. It is not an answer to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten — no backfill. Do not run the whole suite.**

**The app is used by many painting businesses.** Each business sets its own prices and rules. **Nothing of any one business goes into the code, the sample text or a placeholder.** Lucy and the connector must read each business's own set-up from the app, and never use a number written anywhere else.

**Today:**
- The connector has no read of Quote setup.
- It has no read of the Library items, the coat-rate cards (`library_variants`). It can only create and change them, and read Library tasks.
- Lucy works through the same tools, so neither Lucy nor Claude can see a business's own GST setting, labour rate, overhead or card rates.
- There's nowhere for a business to write how its quotes are built.

## Part 1 — Quote setup › Quoting rules

1. A fifth tab in Quote setup, **"Quoting rules"**, after Presentation. It holds one plain multi-line text box, up to 6,000 characters, saved per business with the other Quote setup values. It's empty for every business, with no sample rules.
2. The help line under the heading reads: **"How quotes are built in your business. Lucy and Claude read this every time they build or change a quote. Prices and settings come from Pricing & payment and the Library — write the rules here, not the prices."** The placeholder is a neutral example: "e.g. Exclusions go in the area's note. Site set-up is a custom line with no coats."
3. It uses the same save and unsaved-changes behaviour as the other tabs. The other four tabs don't change.

## Part 2 — the connector reads the business's own set-up

1. **New read tool `get_quote_setup`** (tenant-scoped, read-only):
   - the business's **Quoting rules** text
   - its **Pricing & payment** set-up exactly as stored: GST on top or included, the rate and label, labour rate, overhead %, default deposit % and progress payments, and every other pricing default in that store. Read the store and list what is there; don't invent keys.
2. **New read tool `get_library_items`** (tenant-scoped, read-only, optional `search` / `category`): each Library item's `id`, category, name, `pricedBy`, rates (primer, one coat, two coats, three coats), labour minutes, `prep_rate`, `prep_mins`, `prep_about`. That's the same keys `create_library_item` takes.
3. **`create_quote`, `update_quote` and the Library write tools:** each description starts with **"Before building or changing a quote, read get_quote_setup (this business's quoting rules and pricing set-up) and its Library (get_library_items, get_library_tasks). Follow the quoting rules. A price comes from the Library or from what the user gave — never invent one."**
4. Update the tool-count and tool-list tests to match, and name each one in the report.

## Part 3 — Lucy

1. When the business's Quoting rules aren't empty, they go into Lucy's prompt under their own heading, apart from her Standing instructions: **"THIS BUSINESS'S QUOTING RULES — follow these whenever you build or change a quote. Prices and settings come from the business's set-up: read them with get_quote_setup and the Library."** When the rules are empty, nothing is added.
2. Lucy has the two new read tools, under the area her quote tools are in.
3. Nothing else in her instructions changes.

## Part 4 — never invent a price

1. When `create_quote` or `update_quote` leaves a line with no price, the line is saved **unpriced**, just as the builder shows "… has no price". That means no rate was given, and the line's Library card or task has none.
2. The result's `extra.warnings` names each such line: **"{area} · {line}: no price — left unpriced"**.
3. The server never fills in a price.
4. Check what happens today first. If such a line is quietly priced at $0 with no warning, fix that.

## Not in this round

- No "changed by hand" mark (Josh: no).
- Rule 10 stays as built in B-153: read the quote first, send each line back with its `line_id`.
- No business's rules or prices go anywhere in the code.

## Checks

**Restart the preview's front end before any on-screen check. One dev server at a time.** No CSS keyed on data-testid, no `!important`, no `:has()`. The layout on a phone stays inside the components.

**In-process, through the dry-run server, TS_ only:**
- Give a TS_ business its own pricing set-up, two TS_ Library items with rates, and a TS_ Quoting rules text. `get_quote_setup` returns exactly that text and those values. `get_library_items` returns the two items with their rates.
- **A second TS_ business with different values sees only its own.** That's the isolation test, and it must pass.
- With the model faked, Lucy's prompt has the TS_ rules under their heading when they're set, and nothing when they're empty.
- `update_quote` with a line that has no rate and a Library item with none: the line is saved unpriced, the warning names it, and the subtotal leaves it out.
- `test_r98_connector.py` and the Lucy tool tests pass after their counts are updated.

**On screen, TS_ business only:** Quote setup at 1440 and 390.
- The Quoting rules tab saves and reloads.
- The other four tabs are unchanged by a pixel. Take "before" pictures from a separate checkout (git worktree), never git stash.

## What's new

Draft line (do not publish): **"Quote setup: a new Quoting rules box — Lucy and Claude read it, with your prices and Library, every time they build or change a quote."** Write it to the draft by the card's id, read back before and after, and touch nothing else.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/quoting-rules-report.md`. Save to GitHub and Publish are Josh's clicks.
