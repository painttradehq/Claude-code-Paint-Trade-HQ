# One commit comes out of the paint round, and the client's variation page scrolls on a phone — SENT 10 Dec 05:19 UTC (Josh: "take it out and send the variation fix")

Two things Josh answered in one sentence, sent as one round with two parts.

- **Part 1** is his answer to the decision in the paint-on-quotes report: the fourth commit `8681ff0` comes out. The contradiction was in this chat's brief (`quote-paint-money-message.md`): its rule compared the stored total, its screen step expected a refusal with no save in between.
- **Part 2** is `variation-approval-scroll-message.md` as drafted (what the code shows and how it was reproduced are in that file).

---

## The message for Emergent

# One commit comes out of the paint round, and the client's variation page scrolls on a phone

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. One round, two parts **in this order**, one commit each, one short report. No prototype — nothing new is drawn. Part 1 is Josh's answer to the one decision your paint report put to him; apart from that this is not an answer to any open point of yours or to your "next action items" — change nothing for those.

**Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten. No backfill.**

## Part 1 — `8681ff0` comes out

Josh's answer: **the stored-total comparison.** The contradiction was in the brief, not in your work — its rule said "the total equals the total at acceptance", and its screen step said "Reset to draft → Mark as › Accepted → refused" with no save in between. The rule stands; that screen step was wrong.

**The rule after this part:**
1. Back to Accepted needs the money measure as it is today, **and the quote's stored total equal to `revising.total` to the cent** — `4d0d8b9` as you first wrote it. Nothing is costed at the moment of the check.
2. So **a quote reset to draft and not saved since goes straight back to Accepted, at the figures the client accepted** — whatever its products' prices have done in between. From then on its paint money stays as accepted (the paint round's Part 1).
3. **A quote saved while it was a Draft at a different total** — re-costed at today's prices, or changed — is refused with the existing sentence, as now.
4. Take out only what `8681ff0` added, in `services/quote_revise.py` and its test. Everything else in the paint round stays exactly as it is.
5. If the editor saves by itself anywhere between Reset to draft and Mark as › Accepted, with the user changing nothing, say so in the report — do not change it.

**Checks, in-process, TS_ business:**
- an accepted TS_ quote, paint charged on top; the product's price raised; Reset to draft; nothing saved; Mark as › Accepted → **allowed**: the status is Accepted; `paint_total`, `paint_line`, `subtotal`, `tax_amount`, `total` are the acceptance's to the cent; the earlier acceptance is restored as B-114 does it;
- a save on that quote afterwards → its money identical to the cent;
- the same start, with a save while it is a Draft (the editor's own PUT, nothing else changed) → costed at the new price → Mark as › Accepted → **refused** with the sentence; the price put back and saved → allowed;
- the paint round's other tests, the reset-to-draft tests and the B-114 tests pass.

**On screen,** 1440 then 1024, a TS_ admin: the accepted TS_ quote after its product's price was raised — Reset to draft → the totals show today's cost; change nothing; Mark as › Accepted → it is Accepted and the totals show the accepted figure again; reload → the same.

## Part 2 — The client's variation page scrolls on a phone

Josh: "My client couldn't approve the variation on her mobile phone — she had to use a desktop."

**The fault:** `components/project/detail/VariationApproval.tsx` — the public page's outer element is `minHeight: '100vh'` with no scrolling of its own, and the app's web pages do not scroll at the body (`ScrollViewStyleReset` in `app/+html.tsx`). On a phone the page is taller than the screen, so the name box and the Approve button at the bottom cannot be reached. The quote, invoice and report pages each carry their own scroller; this page is the only client page that does not.

**Show it first (TS_):** a TS_ variation sent for approval; open its public link at phone size (390 × 664, touch) → the Approve button is below the screen and no scroll reaches it. If it does not show, stop this part and say what you saw.

**Not touched:** the page's words and look, what approving does, the same page shown inside Review & Send (`preview`).

**The change:**
1. **The public page scrolls inside itself, the way the quote's public page does** — its outer element takes `flex: 1, minHeight: 0, height: '100%', overflowY: 'auto'` (keep its padding and background). The `preview` use inside Review & Send stays as it is.
2. **The loading and the error states** stay centred on the screen.
3. **Typing the name on a phone:** with the keyboard up, the name box and the Approve button can still be scrolled into view.

**Checks, on screen,** testing agent, the TS_ variation's public link (no sign-in):
- phone 390 × 664 and 360 × 640, touch: scroll to the bottom, type a name, tap Approve → "✓ Approved by …"; Decline the same on a second TS_ variation;
- a variation with a long description and eight lines → every part reachable at phone size;
- desktop 1440 × 900 and 1024 × 600: the same page scrolls when it is taller than the window, and looks as before when it is not;
- Review & Send's preview of a variation in the admin app: unchanged;
- the quote, invoice and report public pages: unchanged (check only).

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/variation-approval-scroll-report.md` — Part 2's "show it first" result at the top, then Part 1's result; add one dated line at the foot of `memory/reports/quote-paint-money-report.md` saying `8681ff0` was taken out on Josh's word. **No new What's new card** — the paint card's words still hold, and Part 2 puts right something a client should always have been able to do. Save to GitHub and Publish are Josh's clicks.
