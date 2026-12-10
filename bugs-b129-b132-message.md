# Bugs B-129 to B-132 — the job's photo pop-ups, the report's pairs, an unpaired After photo, a connector-made line's rate — DRAFT, not sent (waits for Josh's "send")

Josh, 10 Dec: "few other bugs for later" (B-129, B-130, B-131, found on Sophie's job — 303 The Boulevard, EST-0039), then "check"; later the same day "also:" B-132 (EST-0057, Jake).

## What the check found (app repo `e2c816b` for B-129 to B-131, `d3527d9` for B-132; read-only; nothing run on Josh's account)

**B-129 — legitimate. Cause found and the mechanism reproduced here.**
- The job page is one scrolling view (`app/admin/project/[id].tsx`, the `ScrollView` at line 132). The web library's scrolling view carries a transform (`react-native-web` 0.21, `ScrollView` base style: `transform: 'translateZ(0)'`, `overflowY: 'auto'` — read in the published package).
- A pop-up drawn `position: fixed` *inside* a transformed, scrolling element is laid out against that element's content, not the screen — so it sits at the top of the page and scrolls away with it.
- The Photos card (`components/project/photos/ProjectPhotos.tsx`) draws three pop-ups: the photo viewer goes through the file's own `Portal` (drawn at the page body — works); **the "Pair a before with an after" pop-up and the photo editor do not** — both are the shared `Dialog` (`components/estimate/v2/ui.tsx`, `position: 'fixed', inset: 0`) drawn in place.
- Rebuilt here (the library's scroll style + the app's Dialog style, 1440 × 900): page at the top → pop-up at 300–600 px, on screen; scrolled down 6,000 px → pop-up at −5,700 px, off screen. The same pop-up drawn at the page body → on screen at any scroll.
- The other pop-ups on the job page are not affected: the Work card's history goes through a Portal; the completion report pop-up, the variation pop-up and the confirm pop-ups are drawn outside the scrolling view.

**B-130 — legitimate. Cause found by running the app's own lines.**
- The report keeps a stored list of ticked photos (`completion_report.photo_ids`). It is written the first time anything is saved in the report pop-up (a section tick, the message) and holds the After photos that existed then.
- `routes/project_photos.py` `report_payload`: a pair prints only when its After photo is in that list (`a["id"] in chosen`). An After photo added, or paired, after the list was saved is not in it — so its pair is left out, and with no pairs the report page drops the whole section (`r.pairs.length > 0`).
- The pop-up's count is a different sum: `get_completion_report` counts every After photo with a pair, ticked or not — so it says "5 before / after pairs".
- Run here on those lines, made-up photos (5 pairs, 3 unpaired After photos): no stored list → 5 pairs print; **a list saved when only the 3 unpaired photos existed → 0 pairs print, the 3 print under "More of the finished work", the pop-up still says 5** — exactly what Josh saw; the 5 paired photos ticked → 5 pairs print.
- **By hand today:** in the report pop-up, under "Photos to include", tick the paired photos (they show without the purple border). Not seen on Josh's job — if they are already ticked there and the pairs still do not print, the cause is something else.
- A smaller mismatch in the same lines: with every photo unticked the pop-up shows none ticked, but the report reads an empty list as "all".

**B-131 — legitimate.**
- `components/photo-editor/PhotoEditor.tsx` line 63: `canSave = … && !(f.kind === 'after' && !f.pair_id)`; line 95 draws "Pairs with" red when empty.
- The server does not ask for it on a job's photo: `routes/project_photos.py` line 240 — "an After may stay unpaired on the project". The photo viewer saves an unpaired After too. Only the editor refuses.
- A **quote's** photo is different: its own route refuses an After with no pair (`routes/estimates_v2.py` line 291, "An After photo needs a Before photo to pair with"). The editor is shared between the two.
- **By hand today:** in the editor set "Before / after" to "Not paired", rename, Save; then open the photo and press "After" under "Filed as".

**B-132 — legitimate, if the two lines were made by Lucy or the connector (not seen on Josh's quote). Cause found by running the app's own code.**
- The connector's `update_quote` (Lucy uses the same tools) stores a hand-priced line as it is given — the tool's own words for a custom line are `{name, unit, qty, rate, hours, notes, note_show_on_quote}`, no `kind` — and `_resolve_quote_lines` gives a `kind` only to a line with a `library_item_id`. Nothing later fills it in (the model's `lines` is a plain list; `migrate_estimate` leaves lines alone).
- The server reads a missing kind as custom (`line.get("kind") or "custom"`), and so does the editor's `lineRate`, so the line shows and prices correctly.
- But the rate box (`Builder.tsx`) writes `rate` only `if (l.kind === 'custom')`, else `rate_override` — which a custom line never reads. And Edit details (`LinePanel.tsx`) draws its price fields only inside `l.kind === 'library' / 'repair' / 'custom'`.
- Run here: the connector's own `_resolve_quote_lines` on `{name, area, unit: "m2", qty: 22, rate: 7}` → the line handed to the save has **no kind**; the editor's own `lineRate` shows 7; the rate box's own rule with 8.05 → the line gets `rate_override: 8.05`, `rate` stays 7, the box shows 7 again; the server agrees (rate 7.0, $154.00). The same line with `kind: 'custom'` → 8.05, $177.10.
- A Custom line added in the builder carries `kind: 'custom'` and its category (`AddWorkSheet.tsx`), which is why those work. The accepted-quote signatures do not look at a line's kind.
- **By hand today:** delete the line and add it again with Add work › Custom line at the new rate.

**Not in this round:** Josh's idea (ask Before / Progress / After when adding, or set several at once) — recorded in the parking lot only. Also seen, not asked for and left alone: the editor's "Before / after" list has no Process choice, so a Process photo shows "Not paired" there (its filing is kept on Save).

---

## The message for Emergent

# Bugs B-129 to B-132 — the job's photo pop-ups, the report's pairs, an unpaired After photo, a connector-made line's rate

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. One round, four parts, one commit each, one report at the end. No prototype — nothing new is drawn. It is not an answer to any open point of yours or to your "next action items"; change nothing for those.

**Each part starts by showing the fault on the TS_ business, before any code changes. If one does not show, stop that part and say what you saw.**

**Nothing under `app/employee/*` or `components/crew/*`. `components/project/photos/ProjectPhotos.tsx` is also the crew's photo grid (`crew`): what the crew see and can do must come out exactly as it is. No stored row is rewritten. No backfill.**

## Part 1 — B-129: the pair pop-up and the photo editor open in view

Josh: "Scrolled down to the Photos card, clicked 'Pair before / after' (and the photo editor). Nothing seemed to happen — the pop-up was there but drawn about 6,000 px above the screen. Scroll to the top of the page and the pop-up appears."

**The fault:** the job page is one scrolling view (`app/admin/project/[id].tsx`), and the web library's scrolling view carries a transform, so a `position: fixed` pop-up drawn inside it is laid out against the page's content, not the screen. In `ProjectPhotos.tsx` the photo viewer goes through the file's own `Portal` and is fine; the "Pair a before with an after" pop-up and the photo editor are drawn in place.

**Show it first (TS_):** a TS_ job page long enough to scroll; scroll down to the Photos card; press "⇄ Pair before / after" → the pop-up's box is above the top of the screen. The same for the editor, opened from a photo's "✎ Edit marks".

**The change:** on the job page, the pair pop-up and the photo editor are drawn at the page body, the way the photo viewer already is. Nothing about what they show or do changes. The photo editor opened from a quote is not part of this.

## Part 2 — B-130: the completion report prints the pairs the pop-up promises

Josh: "5 pairs set on the job. The 'Before & after pairs' section was ticked, and the pop-up said '5 before / after pairs'. Preview shows no pairs section at all. Only 'More of the finished work' (3 photos) shows."

**The fault:** the report keeps the ticked photos as a stored list (`completion_report.photo_ids`), written the first time anything in the pop-up is saved. `report_payload` prints a pair only when its After photo is in that list, so an After photo added or paired after that save is left out — and its pair with it. The pop-up's count (`get_completion_report`, `"pairs"`) is every After photo with a pair, ticked or not. Also: with every photo unticked the pop-up shows none ticked while the report reads an empty list as "all".

**Show it first (TS_):** a TS_ job with 3 unpaired After photos; open the completion report pop-up and tick or untick a section (the draft is saved); add 5 After photos and pair each with a Before; open the pop-up → it says "5 pairs side by side" and "5 before / after pairs"; Preview → no "Before & after" section, 3 photos under "More of the finished work".

**The rule:**
1. **Until a report is sent, every After photo of the job is in it unless the owner unticked that photo.** A photo added, marked After or paired after the draft was saved is ticked by default.
2. **The pop-up counts what will print:** "N pairs side by side" and the "What {first} will get" list count the pairs among the ticked photos — the same answer as the report page and the PDF.
3. **Every photo unticked means no photos** in the report, and the pop-up says so.
4. **A sent report stays as sent:** its client page and PDF do not change when photos are added or paired later. "Send again" sends what is ticked then.
5. **A draft saved before this round** is read as it is today until its ticks are next saved in the pop-up; from that save on, rule 1 applies. No stored report is rewritten.
6. How the ticks are stored is yours to choose (keeping the unticked photos instead of the ticked ones is one way) — say which in the report.

## Part 3 — B-131: on a job's photo, "Pairs with" is optional in the editor

Josh: "Edit marks on an After photo that isn't in a pair, to rename it from 'Site · 11' to 'Master bedroom'. 'Pairs with' goes red and Save photo stays greyed out. Finished photos that aren't paired can't be renamed — they print on the client's report as 'Site · 11', 'Site · 12', 'Site · 13'."

**The fault:** `components/photo-editor/PhotoEditor.tsx` — `canSave` refuses an After photo with no pair and draws "Pairs with" red. On a job's photo the server allows it (`routes/project_photos.py`: "an After may stay unpaired on the project"), and so does the photo viewer.

**Show it first (TS_):** an unpaired After photo on a TS_ job; "✎ Edit marks"; change the name → "Pairs with" is red and "✓ Save photo" stays greyed.

**The rule:**
1. **In the editor on a job's photo (`scope` project), an After photo saves with no pair:** "Pairs with" is not red, its empty choice reads "No pair", the line "Mark another photo as Before first." does not show in red, and "✓ Save photo" is live once the photo has a name.
2. **A quote's photo (`scope` estimate) keeps today's rule** — its route still refuses an After with no pair; the editor stays as it is there.
3. Choosing a Before in "Pairs with" still pairs, as now.

## Part 4 — B-132: a hand-priced line made through the connector can have its rate changed

Josh: "EST-0057, custom lines 'Strip gable timber to bare (extra prep)' ($7/m²) and 'Garage pedestrian door – outside face' ($50). Clicked the rate box, typed the new rate (8.05 and 57.50), pressed Tab. The box goes back to the old rate and the amount doesn't change. 'Edit details' on the line has no rate field either. It only shows '22.0 m² × $7.00' at the bottom. Library lines on the same quote took new rates fine."

**The fault:** the connector's `update_quote` (and Lucy, on the same tools) stores a hand-priced line as it is given — `{name, unit, qty, rate, …}`, the tool's own words for a custom line — with no `kind`: `_resolve_quote_lines` gives a `kind` only to a line with a `library_item_id`. The server reads a missing kind as custom (`line.get("kind") or "custom"`) and so does the editor's `lineRate`, so the line shows and prices right. But the builder's rate box writes `rate` only `if (l.kind === 'custom')`, else `rate_override`, which a custom line does not read; and Edit details draws its price fields only inside `l.kind === 'library' / 'repair' / 'custom'`.

**Show it first (TS_):** through the connector's `update_quote` on a TS_ Draft quote, save a line `{name, area, unit: "m2", qty: 22, rate: 7}` → the stored line has no `kind`. In the builder: type 8.05 in its rate box, Tab → the box shows 7 again and the amount is unchanged; ⋯ › Edit details → no rate field, only "22.0 m² × $7.00" at the foot.

**The rule:**
1. **The connector stores the line's kind:** a line saved by `update_quote` with no `kind`, no `library_item_id`, no `library` and no `task` is stored as `kind: "custom"`, with `category: "labour"` when none is sent — what a Custom line added in the builder carries. A line sent with its kind keeps it.
2. **A line already stored with no kind works in the builder as the custom line it is priced as:** its rate box changes its `rate` and the amount follows; Edit details shows the custom line's fields. No stored quote is rewritten by this round — such a line takes `kind: "custom"` when its quote is next saved from the builder.
3. **That save is not a change of the quote's money or words:** on a sent or an Accepted quote nothing is refused and nothing asks for re-acceptance because a line gained its kind.
4. Say in the report every place the editor and the server branch on a line's kind, and what each does with a kind-less line after this part. The client's document, the PDF, the job made from the quote and the crew's scope read such a line exactly as before.

## Checks

**In-process, TS_ business:**
- Part 2: the "show it first" job after the change → the payload has 5 pairs and 3 more, and the pop-up's count is 5; untick one paired photo → 4 pairs, the pop-up says 4; untick all → no pairs, no more photos, the pop-up says 0; a job with no stored report → as before;
- a sent TS_ report: add and pair a photo afterwards → the public payload and the PDF are unchanged; Send again → the new pair is in;
- a draft stored the old way (a ticked list only) → read as today; after one tick is changed in the pop-up → a photo added next is ticked by default;
- the PDF and the client page give the same pairs and the same "more" photos;
- Part 3: PATCH of a job photo to After with no pair and a new name → saved, name changed; the quote photo route still refuses an After with no pair;
- Part 4: the connector's `update_quote` with a hand-priced line → stored `kind: "custom"`, `category: "labour"`; `get_estimates {id}` returns it; a line with `library_item_id` → a Library line as before; the connector's existing tests pass with no line changed;
- a TS_ quote holding a line with no kind (as the connector stored them before this round): the editor's own PUT with its rate at 8.05 → stored `rate` 8.05, `kind: "custom"`, the quote's total follows; an Accepted TS_ quote holding such a line, saved from the builder → nothing refused, its money identical to the cent; the client document's rows, the PDF and a job made from such a quote → as before;
- another business's job or quote → 404; the existing completion-report and photo tests pass.

**On screen,** testing agent, a TS_ admin, 1440 then 1024:
- Part 1: the long TS_ job scrolled to the Photos card — "⇄ Pair before / after" opens in view; pick a before and an after, "✓ Pair them" → paired, the pop-up closes; open a photo, "✎ Edit marks" → the editor opens in view, a mark can be drawn, Save works; Escape and the ✕ close each; the same with the page at the top; add a photo → the editor that opens after the upload is in view;
- Part 2: the pop-up on the "show it first" job says 5 pairs, Preview shows "Before & after" with 5 pairs side by side and 3 photos under "More of the finished work"; the PDF the same;
- Part 3: the unpaired After photo renamed in the editor and saved; the new name shows on the tile and on the report preview;
- Part 4: the TS_ quote with the connector-made line — type 8.05 in its rate box, Tab → it stays, the amount reads $177.10, and it is still there after a reload; ⋯ › Edit details shows its rate, and a rate changed there saves; a Library line's rate box and a Custom line added with Add work › Custom line → as before;
- the photo editor opened from a quote: unchanged (check only);
- the crew's photo grid at phone width (a TS_ crew login): unchanged — the grid, a tap on a photo, Add photo.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No backfill. No key, password or admin id in any reply. Report: `memory/reports/bugs-b129-b132-report.md` — the "show it first" result of each part at the top. What's new **Draft** (never publish) — one card in the current draft, title "Job photos, the completion report and quote lines — four fixes": "The Pair before / after pop-up and the photo editor now open in view wherever you are on the job page. New finished photos and new pairs are included in the completion report unless you untick them, and the pop-up's count matches what prints. A finished photo can be renamed and saved without a pair. And a line Lucy added to a quote can have its rate changed in the builder." Save to GitHub and Publish are Josh's clicks.
