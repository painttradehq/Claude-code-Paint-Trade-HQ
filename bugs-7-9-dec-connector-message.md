# Bug list 7–9 Dec, round 2 of 2 — B-118, B-119: the connector's quote areas and Library items — Josh: "send" (09 Dec 22:42 UTC); QUEUED, goes after round 1 reports

Josh, 9 Dec, with `PTHQ-bugs-recent-7-9Dec.md`: "check these bugs … test on the test account and if legitimate fix them."

On 28 Nov he said "Leave the connector alone" — about one Lucy round (contracts on the full package only; the connector was not to be restricted with her). This list asks for these connector bugs to be fixed, so that sentence is not read as covering it. Said to Josh.

## Checked against the code (app repo `e605728`) — neither is already fixed

### B-118 — area names on lines create duplicate areas; areas without ids orphan every line — LEGITIMATE, reproduced
`services/connector_tools.py` `_resolve_quote_lines`: the name index is built **only from areas that have an id** (`by_name = {… for x in areas if x.get("id")}`), and an area sent without an id is never given one. Run here on the connector's own function with a stand-in for the database:
- areas without ids + lines naming them, one call → the sent areas (with their notes, **no id**) plus a second, empty, same-named set **with** ids; every line lands on the empty ones — his case 1;
- lines naming areas already stored without ids → the same doubling — his case 3;
- stored areas that have ids → the names resolve and nothing is made — the only case that works.
His case 2 (areas re-sent alone → every line's area gone) follows from the same thing: the re-sent areas carry no ids, so the lines' `area_id`s point at nothing.
`get_estimates` with an id returns each line's area **name** and the areas as a **count** — no area ids.

### B-119 — the Library item's prep rate; new categories — LEGITIMATE
- `create_library_item` / `update_library_item` hand the arguments straight to the route's models, which drop unknown keys in silence. The stored keys are `prepRate`, `prepMinutes`, `prepAbout`; the connector's own `list_library_items` reports them as `prep_rate`, `prep_mins` — so the natural keys to write back do nothing, with no warning. The tool's description says only "prep".
- Categories are a fixed list (`routes/library_variants.py` `LIBRARY_CATEGORIES`, mirrored in the app's Library rail); the refusal does not say which exist. **The app itself has no way to add a category**, so that half is a new feature, not in this round.

---

## The message for Emergent

# Bug list 7–9 Dec, round 2 of 2 — the connector's quote areas (B-118) and Library items (B-119)

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. One round, two commits in this order, one report at the end. No prototype — nothing is drawn. It is not an answer to any open point of yours or to your "next action items"; change nothing for those.

Josh: "Check these bugs — take a look and **test on the test account**, and if legitimate fix them." **So each part starts by showing the fault on the TS_ business, before any code changes. If one does not show, stop that part and say what you saw.**

**Connector tools only (`services/connector_tools.py`, `services/connector_quote_keys.py`) — the app's screens, the routes' own behaviour for the app, and Lucy's words are not touched. Lucy shares these tools and gets the same fixes. No stored row is rewritten except the quote being saved. No backfill.**

## Part 1 — B-118: `update_quote` — an area is found by its name

**Show it first (TS_):** on a TS_ draft quote: (1) two areas sent without ids, each with a note, plus two lines naming them, in one call → four areas, the lines on the empty pair; (2) the two areas sent again alone → the stored lines have no area; (3) the lines sent again naming the areas → two more same-named areas.

**The rules** (`_resolve_quote_lines` and what feeds it):
1. **Every area that is saved has an id.** An area sent without one takes the id of the stored area of the same name (trimmed, any case) when exactly one stored area has that name and no other sent area has claimed it; otherwise a new id. A stored area that has no id is given one the moment the quote is next saved through the tool.
2. **A line's `area` name is looked up among the areas being saved** — the ones sent in this call, or the stored ones when none are sent — whether or not they arrived with ids. A new area is made only when none has that name.
3. **Two areas with the same name:** the line goes to the first, and a warning says so and names the `area_id`s to use instead.
4. **Areas sent without lines:** because of rule 1 the stored lines stay on their areas when the names match. Any stored line that is still left pointing at an area that no longer exists comes back as a warning: how many lines, and under which old area names.
5. **`get_estimates` with an id** also returns `area_items` — each area's `area_id`, name, width, length, height, sqm, notes, note_show_on_quote — and each line item's `area_id` beside its area name.
6. The description of `update_quote` says: areas are matched by name when sent without ids; a line's `area` is resolved against the areas in the same call or the stored ones.
7. Warnings come back where `update_quote`'s existing warnings do.

## Part 2 — B-119: Library items — the prep rate's names, unknown keys, the categories

**Show it first (TS_):** `update_library_item` with `prep_rate: 4` on a TS_ item → OK, and `list_library_items` still shows `prep_rate` empty; `create_library_item` with category "Tiles" → refused with no list.

1. **`create_library_item` and `update_library_item` take the names `list_library_items` gives back:** `prep_rate`, `prep_mins`, `prep_about` — as well as `prepRate`, `prepMinutes`, `prepAbout`. Both spellings sent with different values → refused, naming the two.
2. **A key the item does not have is never dropped in silence:** it comes back as a warning naming the key and listing the keys an item takes — the way `update_quote` already does. `prep` alone and `rates.prep` are such keys; the warning for them says "the prep rate is `prep_rate`, its minutes `prep_mins`".
3. **An unknown category is refused with the list:** "Unknown Library category: 'Tiles'. The Library's categories are: Walls, Ceilings, …" — every category, in the Library's order.
4. **The descriptions** of both tools name `prep_rate` (dollars per unit, added when a line's Preparation is on), `prep_mins`, `prep_about`, `pricedBy` and its four values, and say categories are the Library's fixed list.
5. **Not in this round:** making a new category — the app has none either.

## Checks

**In-process, TS_ business:**
- Part 1: the three "show it first" calls now give: two areas with ids, notes and dimensions kept, each line on its area; areas re-sent alone → the lines still on their areas, no warning; lines re-sent by name → no new area; an area sent with a new name → created; a renamed area sent without an id while its lines are not re-sent → the warning of rule 4; two same-named areas → the warning of rule 3; `get_estimates {id}` → `area_items` with ids, and every line's `area_id`; a quote saved through the app's own screen is byte-for-byte as before;
- Part 2: `prep_rate`, `prep_mins`, `prep_about` saved and read back; `prepRate` still works; both spellings with different values → refused; `prep: 4` and `rates: {prep: 4}` → saved without it, with the warning; an unknown category → the sentence with every category; an item created with a valid category as before;
- the connector's existing tests pass; say which lines changed and why;
- another business's quote or item → not found.

**No on-screen part** — nothing in the app's screens changes. One check through the app: open the TS_ quote the connector saved in the quote editor at 1440 → the two areas, their notes and dimensions, each with its line.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/bugs-7-9-dec-connector-report.md` — the "show it first" result of each part at the top. **No What's new card** — nothing in the app changes for a customer. Save to GitHub and Publish are Josh's clicks.
