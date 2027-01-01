# Receipts round — receipts on a job's expenses — SENT 1 Jan 2027 on Josh's "yes to all three, write it up and send"

Parking lot 15 (B-041's first ask). Parking lot 6 (preview a variation before sending) turned out to be built already (Fix Round K follow-up), so nothing is built for it. Preview `receipts-preview.html` (Receipts → New / Today; Variation preview = the window as the app has it). Josh's three yeses: receipts go in the job folder's **Receipts** folder; they show **only under the expense** (not in the Attachments card, never to the crew); the connector's job read **lists each expense's receipt names** (no connector upload until the Lucy work in mid-January).

Files `receipts-round/` (2 front-end files + `SHA256.txt`), base GitHub `main` `f377e43`. Emergent's quick-fixes commit `52f20cd5` doesn't touch either file. Checked with the final files in place: `receipts-final-entry.tsx`, and `rfcheck.js` at 1440 and 390 against a pretend server.

---

## The message for Emergent

# Receipts on a job's expenses: a photo or PDF on each expense, kept in the job's Receipts folder

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

From the admin chat, on Josh's word. He went through a preview drawn from the app's own job-page card parts, and chose this. It is built on top of your quick-fixes commit `52f20cd5`. **Leave that commit as it is.**

- **Nothing under `app/employee/*` or `components/crew/*`.** The crew app doesn't change.
- **No backfill:** no stored expense, attachment or folder is rewritten.
- **Never git stash.**

## What Josh wants

On the job page's **Expenses** card, an expense can carry its receipts: a photo or a PDF, one or more.
- The **Add expense** form has a **Receipt** box. On a phone it offers the camera or a file; on a computer it takes a file or a drop.
- Each expense row has **Add receipt**, for adding one later.
- Receipts show under their expense. A tap opens one; × deletes it.
- **Deleting an expense deletes its receipts.**
- Receipts are kept in the job's folder: `Paint Trade HQ / Project-Portfolios / <job folder> / Receipts`, next to `Plans and files`.
- They show **only** under the expense. They are not in the job's Attachments card, the quote's files, the Review & Send box or the client's Files card. **The crew never see them.**
- The expense form already has a Materials category. That stays as it is.

## Part A — backend (do this first)

A receipt is an ordinary `attachments` row that also carries `expense_id`.

**A1. `services/storage_layout.py`**
- Add `RECEIPTS = "Receipts"`.
- Add `receipts_path(est, project=None)` → `Project-Portfolios/<job folder>/Receipts`. It uses the same job-folder name as `plans_path`; share one helper for the name.
- In `attachment_path`, a row with `expense_id` belongs in `receipts_path`.

**A2. `routes/attachments.py`, `POST /attachments`: a new form field `expense_id`**
- If `expense_id` is sent:
  - `project_id` is required. Without it, answer 400 "A receipt goes on a job's expense".
  - The expense must be in that job's `expenses` list, and the job must belong to this business. Otherwise answer 404 "Expense not found".
  - Only photos and PDFs are accepted (`kind` `img` or `pdf`). Otherwise answer 415 "“{name}” is not a photo or PDF".
  - At most 10 receipts per expense. The 11th gets 400 "This expense already has 10 receipts — delete one first".
  - The file goes to `receipts_path`. When the quote has the job-folder tree, run `job_folder.ready` first, exactly as today.
  - The row gets `expense_id`, `crew_visible: false` and `send_with_quote: false`.
  - The job activity line reads "Receipt added: {name} · {expense label}".
- Receipts **don't count** toward the job's 50-file cap: leave rows with an `expense_id` out of that count.
- With no `expense_id`, nothing changes.

**A3. `GET /attachments`**
- Rows with an `expense_id` are **left out** of every list: quote, job and client. The Attachments card, the Quote details files, the Review & Send box, the client's Files card, and the connector and Lucy file tools (they call `list_attachments`) never show receipts.
- A new query flag `receipts=1`, used with `project_id`, returns **only** that job's receipt rows. Its `storage` is the Receipts folder's label.
- `svc.serialize` adds `expense_id`.

**A4. `PATCH /attachments/{id}`**
- On a receipt, refuse `crew_visible: true` and `send_with_quote: true` with 400 "A receipt stays with its expense". A rename still works.

**A5. `DELETE /attachments/{id}`**
- No change, except that on a receipt the activity line reads "Receipt deleted: {name}".

**A6. `routes/projects.py`, `delete_expense`**
- After the expense is removed, also remove that expense's receipts, the same way `DELETE /attachments/{id}` does: `svc.remove` the stored file, then set `deleted_at` and `storage_deleted`.
- Lucy's `delete_job_expense` calls this route, so it is covered too.
- `add_expense` is unchanged. It already returns `{expense: {id, …}}`, and the card uses that id.

**A7. Connector, `get_projects` with one job's `id`**
- Each item in `expenses` gets `receipts: [{"id", "name"}]`: that expense's live receipt rows, with no links.
- No new tools. Uploading receipts through the connector is not in this round.

**A8. Folder renames and moves**
- The job-folder rename works by folder id, so the Receipts folder moves with it. Don't add anything for old jobs.

## Part B — the two front-end files Josh is uploading to this chat

Josh is adding three files to this chat: the two app files below and `SHA256.txt`. `receipts-preview.html` is the look (Receipts → New / Today).

**If the two app files aren't in this chat when you reach this part, stop and say so.** Don't rebuild them from this brief.

| File uploaded | Goes to | Today's sha256 (must match before you copy) | sha256 after |
|---|---|---|---|
| `[id].tsx` | `frontend/app/admin/project/[id].tsx` | `d56bf3dcd51fdda5c93f0e8a995f75098b9666001443b71b03464955f5190f0e` | `83ff03d0fab19dd53be227669a8efaabb44d522168252970bd213bd9d12e50a4` |
| `ExpensesCard.tsx` | `frontend/components/project/detail/ExpensesCard.tsx` (new) | — (the file isn't there yet) | `507e832ef0e66d30867fa23bc99f3c3b8c78d977905e84b532056ac2f78c98b3` |

1. **Check before copying.** If `[id].tsx` in `/app` differs from "today", stop, copy nothing, and say so. If `ExpensesCard.tsx` already exists, stop and say so.
2. **Copy, then check.** Copy both files and check the "after" sums. `tsc` must be clean.

**What the files do**
- `[id].tsx` swaps the Expenses card for `<ExpensesCard projectId={id} expenses={exps} total={m.expenses} onChanged={load} say={say} />`. It also removes the card's old state (`exForm`, `ex`, `addEx`). Nothing else on the page changes.
- `ExpensesCard.tsx` is the card. It uses the same `ui` parts, the same form fields and the same expense calls as today, plus these calls:
  - list: `GET /attachments?project_id=&receipts=1` → `items` (each with `expense_id`) and `storage`;
  - add: `POST /attachments` as multipart, with `file`, `project_id` and `expense_id`. The form creates the expense first, then uploads each chosen file with the new id;
  - open: `GET /attachments/{id}/open` with `Accept: application/json` → `window.open(url)`, as the Attachments card does;
  - delete a receipt: confirm, then `DELETE /attachments/{id}`;
  - delete an expense: confirm (naming how many receipts go with it), then `DELETE /projects/{id}/expenses/{eid}`; the server removes its receipts.
- The browser checks the server's own limits before uploading: a photo or PDF, 15 MB each. The foot line shows `storage.provider › storage.folder`.
- Test ids: `project-expenses-card`, `expense-toggle`, `expense-form`, `expense-label`, `expense-amount`, `expense-category`, `expense-date`, `expense-add`, `expense-receipts`, `expense-receipt-drop`, `expense-receipt-pick`, `receipt-file` (the hidden input), `expense-picked-{key}`, `expense-row-{id}`, `expense-receipt-add-{id}`, `expense-delete-{id}`, `expense-receipts-{id}`, `receipt-{id}` (with `-open` and `-delete`), `expense-foot`.

## Checks

**New tests, `test_receipts.py`:** dry-run server, TS_ rows only, with `CLOUD_FAKE=1` as in your storage tests.
- A receipt on a TS_ job's expense gets a row with `expense_id`, stored under `…/<job folder>/Receipts`.
- It's missing from `GET /attachments?project_id=` and from the quote's and client's lists, and it's present with `receipts=1`.
- A `.docx` gets 415. An expense id from another job gets 404. Another TS_ business gets 404, for both the upload and the list.
- The 11th receipt gets 400.
- Receipts don't count toward the 50-file cap.
- `PATCH` with `crew_visible: true` on a receipt gets 400.
- Deleting the expense soft-deletes its receipts, and the fake storage file is gone.
- The connector's `get_projects` with the job id lists each expense's receipt names.
- `crew_rows` and the quote email bundle never include a receipt.

**Also run** the attachments, storage-layout, job-folders, connector and projects files you used in the last rounds, and give the counts.

**Screen checks at 1440 and 390, on TS_ data through the dry-run server.** Restart the front end first.
- Add an expense with two receipts.
- Add a receipt to an existing row.
- Open one.
- Delete one receipt, then delete an expense that has receipts.
- The Attachments card shows no receipt.
- No sideways scroll.

Remove every row you seeded.

## What's New

**No card.** Josh said "leave the whats new out for now". Don't write to the What's New draft.

## Rules

- **Screens:** panels open on the right; no notices or banners (toasts are fine).
- **Nothing from your suggestion list.** Nothing outside this brief.
- **No key, password or admin id** in any reply.
- **Commit:** only the files this round touches, the tests, and the report: `memory/reports/receipts-report.md`.
- **Save to GitHub and Publish are Josh's clicks.**
