# Answer to Emergent's question on photos and documents — DRAFT, NOT SENT (waits for Josh's "send")

**What happened (read at Emergent, 30 Nov 00:42 UTC):** after the archive round, Emergent's chat received the text of two of its own suggestion buttons — "Security Fixes: Fix the two security-audit findings so job photos and documents need a signed-in user to open" and "Review Fixes: Fix the code-review findings, starting with the daily report prefilling crew from a previously selected job". It began, then stopped to ask Josh who should be able to open photos and documents: (a) sign-in for everything, clients through their own page's link — its recommendation; (b) sign-in for crew documents only; (c) sign-in for everything, no client photos. It is waiting.

## What the code shows (app repo `59944df`)

- `GET /api/blobs/{id}` (`routes/blobs.py`) serves any stored image or video by its long random id, and a PDF only when it is a crew document (`kind: employee_file`). No sign-in, and the reply is marked cacheable by anyone for a year.
- It is open on purpose: the client's quote page, the completion report, the presentation, emails and the PDF maker all load photos by that link, and none of them can sign in.
- The app signs people in with a token the screens send with each request — not a cookie. A picture on a page (`<img>`) and a file opened in a new tab cannot send that token. So "sign-in for everything" means changing how every photo is loaded in the admin app **and the crew app**, plus the emails and PDFs — a large round with broken pictures as its failure mode.
- The private kinds on that route are few: crew documents (licences, ID — `employee_file`, images and PDFs) and signature images (`signature`).

## Recommendation

**(b)**, done so that no screen has to change: the private kinds stop being open by link and stop being cacheable; job, quote, report and presentation photos stay exactly as they are. And **one job at a time**: the security fix alone; the review fixes are crew-app files and wait for the crew chat's brief.

---

## The message for Emergent

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

Josh's answer to your question, through the admin chat: **b — crew documents only.**

1. **What closes:** on `GET /api/blobs/{id}`, a file of kind `employee_file` (image or PDF) and a `signature` image. They open only for a signed-in person of the same business — the owner, a team admin with crew access, or the crew member the document belongs to — and they are answered `Cache-Control: private, no-store`.
2. **What stays exactly as it is:** every other photo and video — job photos, quote photos, the presentation, the completion report, logos — the same link, the same header. The client's pages, the emails and the PDFs must look the same before and after.
3. **No screen may lose a picture or a file.** A picture on a page and a file opened in a new tab cannot send the sign-in token, so say how each screen that shows a crew document or a signature will get it — in the admin app and in the crew app — **before** you build, and wait for Josh's word. If the crew app's own screens need a change, stop there: that part is the crew chat's.
4. **The second audit finding** (the attempt limit and the caller's address): do not change it. Say what address headers the hosting actually sends, and stop.
5. **The review fixes: do not start them.** They are crew-app files and will come as the crew chat's own brief.

One job at a time. No key, password or admin id in any reply. Nothing from your own suggestion list. Save to GitHub and Publish are Josh's clicks.
