# Four parts: price refresh removed · Text polish removed · any Library item on any quote · Terms on the quote — SENT to Emergent 29 Nov 07:50 UTC on Josh's word ("first check and send the four part round too")

Josh, 29 Nov, answering the parking lot:
- Price refresh — "since Lucy is now native, not sure how this works as searching external websites requires a browser; remove this feature."
- Text polish — "remove this feature as now Lucy is operable in all pages."
- Any Library item on any quote type — "yes please combine them; often there are lots of items used in both interior and exterior."
- Terms in the quote builder, under the paint card, editable per quote — "I thought we have done this already; if we haven't please do so."

## What the code shows (app repo `e009140`)

- **Price refresh** (`routes/ai_price_refresh.py`, Products page): each product can hold a supplier page link; "AI refresh" fetches those pages on the server, has the AI read the prices, and spends one of the page's own "AI tokens" (10 free). It does not need a browser — but it is the feature he wants gone. Its switch is in Lucy's setup; a finished run can show on the dashboard.
- **Text polish**: only a switch in Lucy's setup and a sentence in the Help guide. The route behind it was removed in Round 44; nothing has a Polish button.
- **Add work** (`components/estimate/v2/AddWorkSheet.tsx`): on a full repaint, an area's sheet already lists its own side's Library items, then a dashed line ("Outside the house — also in your Library"), then the other side's. On an interior-only or exterior-only quote only that side is offered.
- **Terms**: not built. The quote's own `contract_terms` already wins over the business's default template on the PDF; no screen sets it. The builder shows terms only inside Client view.

**Prototype for Part 4:** `estimate-builder-terms.html` (generator `tools/make_terms.py`, checks `tools/test_terms.js` — 78 of 78 at 1440 and 1024). Parts 1–3 need none: two removals and a list that gets longer.

---

## The message as sent (three lines added on sending: it is not an answer to Emergent's audit and review questions; do Parts 1–3 and wait for the prototype before Part 4; nothing from the audit or the review)

# Four parts: price refresh removed · Text polish removed · any Library item on any quote · Terms on the quote

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat. Four parts, one commit each. **Nothing under `app/employee/*`.** Josh uploads `estimate-builder-terms.html` with this message — it is the prototype for Part 4; save it as `memory/specs/estimates/estimate-builder-terms.html`.

## Part 1 — price refresh is removed

Josh: "Remove this feature."

1. **Products page** (`app/admin/library/products.tsx`): the AI refresh button with its token count, its confirm window, its progress and result line go. The supplier-link chip on a product, its window, the link field in the product form and the site name on the Verified line go with them — the link only fed the refresh. The **Verified** tap stays as it is.
2. **Server:** the refresh routes and the token balance route (`routes/ai_price_refresh.py`) go; the `price_refresh` kind is no longer started or picked up by the jobs poller (the poller stays for what else uses it); the dashboard no longer reads finished refresh runs.
3. **Lucy's setup:** the "Price refresh" switch goes; `price_refresh` leaves the features list.
4. **Help guide:** the sentence about refreshing products goes.
5. **Nothing stored is deleted** — saved links, token balances and old runs stay in the database, unread.

Checks, TS_ admin, 1440 then 1024: the Products page has no refresh button, no token count and no link chip; adding, editing and the Verified tap work as before; the old routes answer 404; the dashboard loads with an old refresh run in the database; Lucy's setup shows no Price refresh switch; nothing on the page is left pointing at a removed control.

## Part 2 — Text polish is removed

Josh: "Remove this feature, as now Lucy is operable in all pages."

The "Text polish" switch leaves Lucy's setup; `text_polish` leaves the features list; the Help guide's sentence "In the estimate builder, use Polish…" goes. A saved setting is ignored, not deleted.

Check: Lucy's setup › Features shows "Chat with Lucy" only; saving the setup still works.

## Part 3 — any Library item on any quote

Josh: "Combine them — often there are lots of items used in both interior and exterior."

In Add work (`components/estimate/v2/AddWorkSheet.tsx`), an interior-only or an exterior-only quote behaves as a full repaint already does: the quote's own side first, then the dashed line the sheet already has ("Outside the house — also in your Library" on an interior quote, "Inside the house — also in your Library" on an exterior one), then the other side's categories and items. Search covers both. An item from the other side is added, priced and printed exactly as it is on a full repaint. Nothing else in the sheet changes.

Checks, TS_ admin, 1440 then 1024: on an exterior quote, Add work lists exterior categories, the line, then Ceilings, Skirting and the other interior ones; a ceiling item adds and prices; searching "skirting" finds it; the same the other way round on an interior quote (Eaves, Gutters); a full repaint is unchanged.

## Part 4 — Terms & conditions on the quote, editable for that quote

Josh: "The estimate builder should show the term section under the paint for this quote, as sometimes each quote needs some changes; bring the framing in the estimate builder as it is in the estimate client view and make it editable."

Build the card as the prototype shows it — same words, same order, same states.

1. **Where:** a **Terms & conditions** card on the builder's paper, directly under "Paint for this quote".
2. **What it shows:** the terms that will print on this quote, numbered, heading then wording, in two columns — the Client view's framing. Under the title: "From your {template name} terms · {n} terms · prints on the quote".
3. **Which terms:** the quote's own terms when it has them; otherwise the template chosen for this quote; otherwise the business's default template from Quote setup › Terms.
4. **A template for this quote:** when the business has more than one template, a picker in the card's header lists them, the default marked "(default)". Choosing one changes this quote only (`terms_template_id` on the quote).
5. **Edit for this quote:** one row per term — heading, wording, remove — with "+ Add a term", Cancel and Done. The note while editing: "Only this quote changes. Your saved terms stay as they are." Done saves to the quote's own `contract_terms`; the saved template is never written. Done with nothing changed is not a change.
6. **Changed:** the title carries "Changed for this quote", the picker gives way to **Reset to your {template name} terms**, which clears the quote's own terms.
7. **No saved terms:** "This quote goes out without terms." with **Add terms for this quote**, and "To have terms on every quote, write them once in Quote setup › Terms."
8. **Accepted:** the terms show with no Edit, picker or Reset, and "This quote is accepted. Revise the quote to change its terms." While a quote is being revised the card is editable again. A sent quote that is not accepted stays editable, like the rest of the quote.
9. **Everywhere the quote is read, the same terms:** the builder's Client view, the client's page, the PDF and the emailed PDF. With no terms there is no Terms section.
10. **Review & send's checklist line** follows: "Terms changed for this quote · payment schedule from Settings", or the line as today, or "No terms on this quote · payment schedule from Settings".
11. Changing a quote's terms counts as changing the quote: a sent quote shows it on the client's page as its other edits do. No backfill — quotes already out keep printing what they print today.

Checks: pure — the order in point 3; another business's template id on a quote is ignored; an accepted quote refuses a terms change outside a revision. On screen with the testing agent, TS_ admin, 1440 then 1024 — every state in the prototype, and for a changed quote: the Client view, the client's page and the PDF print the changed terms while another quote of the same business prints the template.

## Rules

These four parts only — nothing from your own suggestion list. No backfill. No notices or banners. Nothing under `app/employee/*`. No key, password or admin id in any reply. One report: `memory/reports/cleanup-and-terms-report.md`. What's new **Draft** (never publish) — one card in draft #47: "Terms on each quote — see the terms that will print, under Paint for this quote, and change them for that quote only." and one line: "Add work now offers every Library item on any quote, inside or outside." Save to GitHub and Publish are Josh's clicks.
