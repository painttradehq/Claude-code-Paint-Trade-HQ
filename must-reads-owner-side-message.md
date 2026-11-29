# Must reads — the owner's page (Settings › Crew app) — SENT to Emergent 29 Nov 05:20 UTC on Josh's word ("send it"), after the crew chat's Round C12 was on GitHub (`0443cab`) and accepted

Josh, 29 Nov, with the crew chat's note `admin-note-must-reads-owner-side.md`: "We are building the crew side in the other chat and it needs your help — look at the files."

## What was read

- The crew chat's note and its spec `c12-must-reads-notes.md` (branch `claude/zealous-gauss-wx3xn1`), and its prototype picture.
- **The crew round is not on GitHub yet** — app repo `main` is `e009140` (28 Nov), with no `must_reads` in `services/crew_app_settings.py` or `routes/crew_app_settings.py`. The crew chat's note asks for this order: its round first (it adds the storage, the checks and the routes), this page after it is accepted.
- The page today (`components/settings/pages/CrewAppPage.tsx`): Onboarding — welcome video, headline, note, "Preview on a phone" (a panel on the right) — saved by the page's save bar (`set-savebar`, `set-save`); the other sections save at once.

## What the crew round gives this page

- `GET /admin/crew-app-settings` → `onboarding.must_reads: [{id, title, text, rev, updated_at}]`, in the owner's order.
- `PUT /admin/crew-app-settings` `{onboarding: {must_reads: [{id?, title, text}]}}` — the whole list each time. With its `id` an item is the same must read; without one it is new; left out it is removed. Changing a title or the words makes it unread again for every crew member and buzzes their phones once. Limits: 12 items, title 1–80, words 1–1,500. A refused save is the 400 `{field: "must_reads", message}`.
- `GET /admin/crew-app-settings/must-reads/status` → `{crew_total, items: [{id, title, read, unread: [{id, name}]}]}`.

## Prototype

`settings-crew-must-reads.html` (generator `tools/make_must_reads.py`, checks `tools/test_must_reads.js` — 96 of 96 at 1440 and 1024).

**One thing in it that is Josh's call** (the crew chat left it open): the empty state offers **Start with three examples** — start and finish, in a client's home, safety on site — which the owner then edits. Say no and that button comes out before this is sent.

---

## The message as sent (two lines added on sending: wait for the prototype file before starting; C12's commit `8aece60` named)

# Must reads — the owner's page (Settings › Crew app)

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat. This is the other half of the crew chat's Round C12, Part 3: the page where the owner writes the must reads and sees who has read them. Josh uploads `settings-crew-must-reads.html` with this message — save it as `memory/specs/settings/settings-crew-must-reads.html`. Build it as the prototype shows: same words, same order, same states.

**Before you start:** `PUT /admin/crew-app-settings` must accept `onboarding.must_reads`, and `GET /admin/crew-app-settings/must-reads/status` must exist, as Round C12 built them. If they are not on the tree, stop and say so.

**Admin app only.** `components/settings/pages/CrewAppPage.tsx` and its parts. Nothing under `app/employee/*` or `components/crew/*`. **No server change:** if a route does not behave as the crew spec (`memory/specs/crew/c12-must-reads-notes.md`) says, report it — do not change it.

## 1. Where

A **Must reads** section on Settings › Crew app, directly under Onboarding. The welcome video, headline, note and their phone preview stay as they are.

Its lead: "The few things every crew member has to know — start and finish times, the rules in a client's home, safety on site. Each person reads them in the crew app and taps Got it: when they join, and again whenever you change the words."

## 2. The list

One card per must read, in the owner's order: ▲▼ to move it, the title, the first two lines of the words, and on the right who has read it, Edit and Remove.

- **Read by {n} of {total}** — from the status route, loaded with the page and again after every save. It opens a **panel on the right**: the must read's title, "Read by {n} of {total}", then "Not read yet · {k}" with the names — or "Everyone on your crew has read this." — and the line "Counts everyone on your crew, including people who have not signed in yet. People you have removed and people waiting for approval are not counted."
- Before saving, a new one reads **New · saves with the page** and one whose title or words changed reads **Changed · everyone reads it again**, in place of the count.
- Under the list: **Add a must read**, "{n} of 12", and **Preview on a phone**. At twelve, Add is off and the count reads "12 of 12 · that is the most".

## 3. Editing one

Edit opens that card in place: **Title** with its counter ("18 / 80") and **What they need to know** with its counter ("84 / 1,500"); the fields stop at 80 and 1,500; line breaks are kept. **Done** closes it — refused with "Each must read needs a title and some words." while either is empty. **Cancel** puts that one back as it was; on a new one that was never filled, it removes it. One card is open at a time.

## 4. Saving

The must reads save with the page's own save bar — the one that saves the welcome headline and note. One `PUT` with the whole list in order: `{id, title, text}` for a saved one, `{title, text}` for a new one.

- Moving, adding, editing or removing one shows the save bar. **Cancel** on the bar puts the list back as saved.
- Beside Save, only while a saved must read's title or words have changed: **"Changing the words asks every crew member to read it again."** A new order alone, or a new one alone, does not show it.
- Save with one half written is refused: that card opens with the line under it. A save the server refuses shows the server's `message` the same way.
- After a save: the list as the server returned it, and the counts from the status route again — a changed or new one reads "Read by 0 of {total}".

## 5. The joining step on a phone

**Preview on a phone** opens the panel on the right — "The Must reads step on the phone · What a new crew member sees when joining, before the agreement." — with the phone drawn from the list as it stands, saved or not: ‹ Back, "Step 4 of 5", MUST READS, "{business} asks every crew member to read these. Tap Got it on each one.", a card per must read with its Got it, and Continue. Under the phone: "People already on your crew get a row on their Dashboard — "{n} things to read" — and one buzz on their phone." With none: "With no must reads, joining has no Must reads step."

## 6. None yet

"**No must reads yet.** Write the few things every crew member has to know. They read each one in the crew app and tap Got it, and you see here who has not." with **Add a must read** and **Start with three examples** — Start and finish · In a client's home · Safety on site, with the prototype's words, added as three new ones for the owner to edit. Nothing is saved until Save.

## Checks

With the testing agent, a TS_ owner whose business has TS_ crew, **1440 then 1024**:
1. None yet → the empty state; Start with three examples → three marked New; Save → three cards each "Read by 0 of {total}"; the TS_ crew member's `GET /employee/must-reads` carries the three.
2. A TS_ crew member taps Got it on one (through the crew route) → reload → that card reads one more; its panel no longer names that person; the others still do.
3. Change one's words → "Changed · everyone reads it again" and the line beside Save → Save → "Read by 0 of {total}"; the crew member sees it unread again. Save again with nothing changed → nothing is sent as changed, the counts hold.
4. Move one down → the save bar without the line → Save → the order holds on reload; no count changes.
5. Add one with no words → Done refused with the line; Save refused the same way; fill it → Save → it is on the list and on the crew route.
6. Remove one → Save → gone from the list and from the crew route.
7. Twelve → Add is off; a thirteenth sent by hand is refused with the server's "Add up to 12 must reads." shown on the page.
8. The phone preview follows unsaved edits; with none it says the step is not shown.
9. Both panels open on the right and close with ✕, Escape and a click outside; nothing runs off sideways at either width; the welcome headline and note still save as before.
10. Another business's owner sees none of this business's must reads or names.

## Rules

This page only — nothing from your own suggestion list. No notices or banners. Nothing under `app/employee/*` or `components/crew/*`; no server change. No key, password or admin id in any reply. Report: `memory/reports/must-reads-owner-page-report.md`. What's new: the crew round's Draft card "Must reads" stays as drafted and unpublished — add nothing. Save to GitHub and Publish are Josh's clicks.
