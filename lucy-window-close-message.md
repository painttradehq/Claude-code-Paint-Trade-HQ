# Lucy's window: a click outside closes it · the chat stays · New chat on the header, Close in the menu — SENT 30 Nov 04:06 UTC as Job 4 of `four-jobs-30-nov-message.md`, on Josh's word

Josh, 30 Nov: "When opening Lucy's window it's covering the screen; if I want to close it I have to click X. Lucy's window should close if clicking outside it on the screen, and of course the inside stays on — meaning by opening again it doesn't start a new chat unless users click on the new chat. The new chat (+) is located inside the three-dot option drop-down; please take it out and replace it with (x)."

**Read as:** New chat (+) comes out of the ⋯ menu onto the header, in the ✕'s place; the ✕ goes into the menu where New chat was.

## What the code shows (app repo `59944df`)

- Lucy's window is `components/tester/HelperPanel.tsx`, opened by the bubble in `components/tester/HelperBubble.tsx` (mounted once in `app/admin/_layout.tsx`). It is a panel down the right: 480 or 560 px wide (640 or 760 when widened), the full height less 16 px top and bottom. There is no layer over the page behind it.
- **It closes two ways today:** the ✕ (`tc-close`) and Escape. The bubble is hidden while it is open. Nothing listens for a click outside.
- **The chat already stays:** the window is kept mounted and hidden (`display: none`), and the conversation id and messages are held in the panel ("kept while the box is closed and reopened"). A new chat starts only from `newChat`.
- **The header:** Lucy's face, "Lucy", the wider button, ⋯, ✕. **The ⋯ menu:** New chat, Past chats, (testers: Report a problem, My reports), a line, What Lucy can do, Lucy's setup.

## Prototype

`lucy-window-close.html` (generator `tools/make_lucy_close.py` — a patch of `lucy-operator.html`; checks `tools/test_lucy_close.js` — 75 of 75 at 1440, 1024 and inside the locked-down viewer).

**One thing for Josh to know:** the + now sits exactly where the ✕ was. A click there out of habit starts a new chat instead of closing; the chat that was open is not lost — it is under Past chats.

---

## The message for Emergent

# Lucy's window: a click outside closes it · the chat stays · New chat on the header, Close in the menu

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat. A small round of its own, after the archive round — one at a time. It is not an answer to your audit and review questions; change nothing for them. Josh uploads `lucy-window-close.html` with this message — save it as `memory/specs/lucy/lucy-window-close.html`. Build it as the prototype shows. **If the file is not with you yet, wait for it.**

Josh: "Lucy's window should close if clicking outside it on the screen, and of course the inside stays on — by opening again it doesn't start a new chat unless users click on the new chat. The new chat (+) is located inside the three-dot drop-down; please take it out and replace it with (x)."

**Where:** `components/tester/HelperPanel.tsx` and `components/tester/HelperBubble.tsx`. Web only. No server change. Nothing under `app/employee/*` or `components/crew/*`.

## 1. A click outside closes Lucy

While her window is open, a press that **starts** outside it closes it — the same `onClose` the ✕ calls today.

- **Nothing is laid over the page.** The page takes the click as it always does: a click on a sidebar link opens that page and closes Lucy in the one click.
- **Inside never closes:** her messages and cards, the message box, the header, the ⋯ menu, the attach menu, and anything her window itself opens over the page (a photo view, a confirm).
- **Lucy's setup:** while her setup panel is open, a click outside does nothing to the chat window — the setup panel closes its own way first, as Escape does today.
- **Selecting text** that starts inside and ends outside does not close her. Choosing a photo in the computer's file chooser does not close her.
- **Escape** closes her as today.

## 2. The inside stays as it is

Closing changes nothing inside, whichever way she is closed: the chat, a half-typed message, an attached photo, a card waiting for a tap, the wider setting. A reply still being written when she is closed carries on and is there when she is opened again — once. Opening her again shows the same chat. **A new chat starts only from New chat.**

This is how the panel holds its state today; the round must keep it true for the new way of closing.

## 3. The header and the menu swap

- **The header:** the ✕ leaves. **New chat** — the + (`add` icon, `ai-new-chat-btn`, labelled "New chat") — takes its place, last on the right after ⋯. It does what the menu item does today, from Lucy's view and from My reports.
- **The ⋯ menu:** **Close** (the `close` icon, `tc-close`) is the first item, where New chat was. New chat is no longer in the menu. Past chats, Report a problem, My reports, What Lucy can do and Lucy's setup are unchanged.

## Checks

With the testing agent, a TS_ admin, **1440 then 1024**:
1. The header reads wider, ⋯, + — no ✕. The menu starts with Close and has no New chat.
2. Send a message and get a reply; type half a message; click a sidebar link → that page opens and Lucy is closed; the bubble is back.
3. Open her → the same chat, the half-typed message still in the box.
4. Send a message and click outside while she is answering → open her after → the answer is there once; Past chats holds that conversation once.
5. With "ask me first" on: a card waiting → close by a click outside → open → the card is still waiting, and its button works.
6. Clicks on her messages, the box, the header, the ⋯ menu and the attach menu do not close her; nor does selecting text from inside out past her edge.
7. ⋯ › Close closes her; Escape closes her; the chat is there after each.
8. With Lucy's setup open, a click on the page does not close the chat window; with setup closed, it does.
9. Close and open her three times → still the same chat. + → an empty chat; the earlier one is under Past chats.
10. A quote's drawer open beside Lucy: a click in the drawer closes Lucy and the drawer does what was clicked.
11. Nothing runs off sideways at either width.

## Rules

This round only — nothing from your own suggestion list, nothing from the audit or the review. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/lucy-window-close-report.md`. What's new **Draft** (never publish) — one card in draft #47: "Lucy closes when you click outside her window — your chat is still there when you open her again. New chat is now the + at the top of her window." Save to GitHub and Publish are Josh's clicks.
