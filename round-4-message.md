# Round 4 — a quote put back to Draft cannot be accepted from the client's link (B-151) — SENT 12 Dec 02:49 UTC (Josh: "saved in gi and check and send the next")

The last confirmed leftover of the full test's family of B-138 (a closed quote accepted from its old link). Checked in the code here at `c48ffb0` (read-only; nothing run on his account). Next bug number after this: B-152.

- **B-151 — confirmed in the code.** The quote status route (`PATCH /estimates/{id}/status` → `draft`) sets the status only; the client's link (`share_token`, made on the first send) stays. On that link: `get_public_estimate` holds the document back only when `_updating(est)` — `revising` **and** Draft, which is what Reset to draft on an accepted quote sets — so a sent quote marked Draft by hand shows in full; `accept_public_estimate` refuses only already-accepted, `_updating`, on hold, archived and declined, so on a Draft it goes through: status Accepted, the signature stored, the job created. `decline_public_estimate` goes through the same way.
- **Checked so the fix has no side effect:** saving a sent quote never changes its status (`routes/estimates.py`, "saves never change status"), so the only ways into Draft are Mark as › Draft and Reset to draft. A quote never sent has no link. Sending again reuses the same link (`est.get("share_token") or …`).
- **Left out on purpose:** the client's PDF link and attachment link (they do not ask `_updating` today either).

---

## The message for Emergent

# Round 4 — a quote put back to Draft cannot be accepted from the client's link (B-151)

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. One small part, one commit, added to the same report as a "Round 4" section. No prototype — no new screen and no new words. It is not an answer to any other open point of yours or to your "next action items". **Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten. No backfill. Do not run the whole suite.** Restart the preview's front end before any on-screen check.

## Part 1 — B-151: a quote in Draft is not open on the client's link

**The fault:** a sent quote the office moves back to Draft by hand (Estimates › the quote › Mark as › Draft) still opens in full on the client's link, and Accept on it goes through — the quote becomes Accepted with the client's signature and the job is created. Decline goes through too. Round 1 closed this for on hold, archived and declined; Draft was left open.

**Show it first (TS_):** send a TS_ quote → mark it Draft → open its client link: the whole quote shows → accept it: the quote is Accepted and a job exists.

**The rule:**
1. **A quote in Draft that has a client link is treated on that link exactly as a quote being revised is treated today:** the page shows the existing "This quote is being updated" screen and no document, no view is recorded, and Accept and Decline are refused with the existing sentence ("This quote is being updated — a new version is on its way."). One test in one place — the three client routes already ask it.
2. **Sending it again, or marking it Sent, opens the same link again** — as today.
3. **Copy link in the Estimates drawer, on a Draft:** says what it already says for a quote never sent ("Send the estimate first to generate a shareable link.") and copies nothing.
4. **Unchanged:** a quote never sent (it has no link); on hold, archived, declined and accepted, as round 1 left them; Reset to draft on an accepted quote; saving a sent quote (its status stays Sent, its link stays open); the client's PDF link and attachment link.
5. No new words, no stored row rewritten.

**Checks — in-process, TS_ business, dry-run server:**
- sent → Draft: the client's page answer is the "being updated" one, with no document, and the view count does not move; Accept is refused and the quote is still Draft with no signature, no job and no invoice; Decline is refused and the quote is still Draft;
- viewed → Draft: the same;
- Draft → sent again (by Send, and by Mark as › Sent): the page shows the quote and Accept works, on the same link;
- unchanged: round 1's on hold / archived / declined tests; Reset to draft on an accepted quote; an accepted quote's link; a sent quote saved with a changed line is still Sent and still opens;
- the existing quote, send, accept and revise tests pass. The harness worker runs no job.

**On screen,** testing agent: the client's link of the Draft at 390 × 664 and 1440 — the "being updated" screen, no Accept; after Send, the quote and Accept. Office at 1440 then 1024 — Copy link on the Draft shows the message and copies nothing; on the same quote once Sent it copies.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Add a "Round 4" section to `memory/reports/round-3-leftovers-report.md`. No new What's new card — add one line to the "More fixes from the full test" Draft card: "A quote you move back to Draft can't be accepted from its old link until you send it again." Draft only. Save to GitHub and Publish are Josh's clicks.
