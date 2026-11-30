# Four jobs, in order: crew documents · the jobs list · the Google account chooser · Lucy's window — SENT to Emergent 30 Nov 04:06 UTC on Josh's word, with Emergent stopped and Round C14 (crew) done

Josh, 30 Nov: "Option A: close only the documents (licences, ID, certificates). Profile photos stay open by link." — on the crew app's one change: "include it." — "and send Lucy window thing, and Google account chooser, and the other one."

The four parts are the drafts `crew-documents-gate-message.md`, `jobs-list-no-budget-message.md`, `crm-mail-account-chooser-message.md` and `lucy-window-close-message.md`, put in one message with an order.

---

## The message as sent

# Four jobs, in this order — one at a time

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat, each on Josh's word. Do them in this order, one commit each (more where a job says so), and report each before starting the next: **1 crew documents · 2 the jobs list · 3 the Google account chooser · 4 Lucy's window.** Job 4 needs its prototype, `lucy-window-close.html`, which Josh uploads; if it is not with you when you reach Job 4, stop there and wait. **Still not to be started:** the review fixes. **Still not to be changed:** the attempt limit.

## Job 1 — Crew documents open only for a signed-in person

Josh's answers to your plan: **Option A** — close only the documents (licences, ID, certificates); profile photos stay open by link — and **the crew app's one change is included here**, so the lock and both screens go out in one publish.

1. **What closes** on `GET /api/blobs/{id}`: a crew **document** — a file of kind `employee_file` that is not a profile photo, image or PDF — and a file of kind `signature`. Tell a document from a profile photo on read, from what is already stored (a profile photo is saved as `photo.{ext}`, a document under its document key; confirm that against the employee row that points at the file and say in the report which rule you used). Nothing stored is rewritten.
2. **Who may open one:** the owner of that business, a team admin of it with crew access, and the crew member the document belongs to. Anyone else — no sign-in, another business, another crew member of the same business — gets the same 404 as a file that does not exist.
3. **Its header:** `Cache-Control: private, no-store`.
4. **Everything else is exactly as today** — profile photos, job and quote photos, the presentation, the completion report, logos, the owner's business signature: the same link and the same header. The client's pages, the emails and the PDFs look the same before and after. Video range requests still work.
5. **The admin app:** the employee page's Documents "View" (and any other admin place that opens a crew document) fetches the file with the sign-in and opens that copy, the way a signed contract downloads today.
6. **The crew app — one function, on Josh's word:** `frontend/utils/crewFiles.ts`, `openStored`. In a browser it opens the bare link; make it fetch a link under `/api/` with the sign-in and open that copy, as its phone path already does. **Nothing under `app/employee/*` or `components/crew/*`.** If a crew screen shows a crew document any other way — as a picture on the page — stop and say which; do not change it.
7. **Say in the report** whether the hosting keeps its own copies of `/api/blobs/…` answers (a document already fetched under the old one-year header cannot be recalled from a browser).

**Checks.** In-process, TS_ business:
- a crew document with no sign-in → 404; as another business's owner → 404; as another crew member of the same business → 404; as a team admin without crew access → refused; as its own crew member, the owner, and a team admin with crew access → 200 with `private, no-store`; a PDF document the same;
- a profile photo, a job photo and a quote photo with no sign-in → 200 with today's header, byte for byte;
- a `signature` file with no sign-in → 404; the signed contract's own signature route still answers as today.

On screen with the testing agent: a TS_ owner at 1440 then 1024 — Documents › View opens the document; crew faces show on the wall, the list and the employee page. A TS_ crew member in a browser at phone width — Profile › a document › View opens it; the member's own photo shows. The client's quote page, the completion report and a quote PDF still show their photos.

No What's new card. Report: `memory/reports/crew-documents-gate-report.md`.

## Job 2 — The jobs list: no "over budget" on a job with no cost budget

The gap you reported after the Job money round. **Where:** `app/admin/projects.tsx` only; it reads the snapshot's own `no_cost_budget`. No server change.

For a job the snapshot reports as having no cost budget:
1. **No flag:** "Cost {amount} over budget" is not raised, so the job is not under Needs attention for that reason. Its other flags are untouched.
2. **The board's card:** no bar; the line reads "Cost {cost to date} · no cost budget".
3. **The list's "Cost · budget" cell:** the cost to date, and under it "no cost budget" in the muted style.

A job with a cost budget is exactly as it is today.

**Checks,** testing agent, a TS_ admin, 1440 then 1024: a TS_ job in progress with no cost budget and costs logged — no flag, not under Needs attention for it, no bar, the two texts; a TS_ job with hours on its quote and cost above budget — the flag, the red bar and "Cost {x} of {y} budget" as today; the job page's card and the list agree on which jobs have no cost budget; nothing runs off sideways.

No new What's new card. Report: a short section at the end of `memory/reports/job-money-before-gst-report.md`.

## Job 3 — Connect email: Google always asks which account

Josh connected the CRM's email and Google went straight to the account his browser was signed in to — the wrong one — without asking.

**The change** — `routes/comms.py`, `inbox_connect`, the Gmail link only: `prompt` becomes `consent select_account`, so Google shows its "Choose an account" page every time. Nothing else in the link changes: the same client, scopes, return address and state.

**Not changed:** the callback, what is stored, the Microsoft link, the Drive and Calendar links, any screen of the app.

**Checks:** the link `GET /comms/inbox/connect/gmail` returns carries `prompt=consent select_account` (URL-encoded) and is otherwise the same as before, parameter for parameter; the Microsoft, Drive and Calendar links are the same before and after. No real Google sign-in is run — say so. No client id or secret in the reply.

No What's new card. Report: three lines in your reply.

## Job 4 — Lucy's window: a click outside closes it · the chat stays · New chat on the header, Close in the menu

Josh uploads `lucy-window-close.html` — save it as `memory/specs/lucy/lucy-window-close.html` and build it as the prototype shows. **If the file is not with you, wait for it.**

Josh: "Lucy's window should close if clicking outside it on the screen, and of course the inside stays on — by opening again it doesn't start a new chat unless users click on the new chat. The new chat (+) is located inside the three-dot drop-down; please take it out and replace it with (x)."

**Where:** `components/tester/HelperPanel.tsx` and `components/tester/HelperBubble.tsx`. Web only. No server change.

1. **A click outside closes Lucy.** While her window is open, a press that **starts** outside it closes it — the same `onClose` the ✕ calls today.
   - **Nothing is laid over the page.** The page takes the click as it always does: a click on a sidebar link opens that page and closes Lucy in the one click.
   - **Inside never closes:** her messages and cards, the message box, the header, the ⋯ menu, the attach menu, and anything her window itself opens over the page (a photo view, a confirm).
   - **Lucy's setup:** while her setup panel is open, a click outside does nothing to the chat window — the setup panel closes its own way first, as Escape does today.
   - **Selecting text** that starts inside and ends outside does not close her. Choosing a photo in the computer's file chooser does not close her.
   - **Escape** closes her as today.
2. **The inside stays as it is.** Closing changes nothing inside, whichever way she is closed: the chat, a half-typed message, an attached photo, a card waiting for a tap, the wider setting. A reply still being written when she is closed carries on and is there when she is opened again — once. Opening her again shows the same chat. **A new chat starts only from New chat.** This is how the panel holds its state today; keep it true for the new way of closing.
3. **The header and the menu swap.**
   - **The header:** the ✕ leaves. **New chat** — the + (`add` icon, `ai-new-chat-btn`, labelled "New chat") — takes its place, last on the right after ⋯. It does what the menu item does today, from Lucy's view and from My reports.
   - **The ⋯ menu:** **Close** (the `close` icon, `tc-close`) is the first item, where New chat was. New chat is no longer in the menu. Past chats, Report a problem, My reports, What Lucy can do and Lucy's setup are unchanged.

**Checks,** testing agent, a TS_ admin, 1440 then 1024:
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

What's new **Draft** (never publish) — one card in draft #47: "Lucy closes when you click outside her window — your chat is still there when you open her again. New chat is now the + at the top of her window." Report: `memory/reports/lucy-window-close-report.md`.

## Rules for all four

Only what each job says — nothing from your own suggestion list, nothing else from the audit or the review. No notices or banners. Outside Job 1's one function in `utils/crewFiles.ts`, nothing of the crew app's is touched. No key, password, client id or admin id in any reply. Save to GitHub and Publish are Josh's clicks.
