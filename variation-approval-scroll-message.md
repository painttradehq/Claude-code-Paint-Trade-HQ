# The client's variation page scrolls on a phone — SENT 10 Dec 05:19 UTC as Part 2 of `back-to-accepted-and-variation-scroll-message.md` (Josh: "send the variation fix")

Josh, 10 Dec: "parking lots: just received feedback from my client regarding the approval of variation — she said she couldn't approve the variation on her mobile phone and she had to use desktop to approve them. Please check."

## What the code shows (app repo `9c5793e`, read-only)

- The page a client opens from the variation's link is `app/variation/[token].tsx` → `components/project/detail/VariationApproval.tsx`. Its outer element is `minHeight: '100vh'` with **no scrolling of its own**.
- The app's web pages never scroll at the body: `app/+html.tsx` carries expo-router's `ScrollViewStyleReset` (`body { overflow: hidden }`, the root a full-height flex box). Every other client page gives itself a scroller — the quote (`app/quote/[token].tsx`), the invoice (`app/invoice/[token].tsx`) and the completion report (`app/report/[token].tsx`) all use `flex: 1, minHeight: 0, height: '100%', overflowY: 'auto'`. The variation page is the only one that does not.
- So when the document is taller than the screen, the rest cannot be reached. The name box and the Approve button are at the bottom.

## Reproduced (a rebuild of the page's layout with its own inline styles and that reset — not the app itself)

- **Phone (390 × 664):** the page is about 1,257 px tall; the Approve button sits at 1,074 px; wheel, touch and document scrolling all leave it there — **not reachable**.
- **Desktop (1440 × 900):** the button sits at 781 px — on screen, so it works (a longer variation would be cut off there too).
- With the quote page's scroller on the outer element: reachable on both.

---

## The message for Emergent

# The client's variation page scrolls on a phone

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word. One small round, one commit, one short report. No prototype — nothing new is drawn. It is not an answer to any open point of yours or to your "next action items"; change nothing for those.

Josh: "My client couldn't approve the variation on her mobile phone — she had to use a desktop."

**The fault:** `components/project/detail/VariationApproval.tsx` — the public page's outer element is `minHeight: '100vh'` with no scrolling of its own, and the app's web pages do not scroll at the body (`ScrollViewStyleReset` in `app/+html.tsx`). On a phone the page is taller than the screen, so the name box and the Approve button at the bottom cannot be reached. The quote, invoice and report pages each carry their own scroller; this page is the only client page that does not.

**Show it first (TS_):** a TS_ variation sent for approval; open its public link at phone size (390 × 664, touch) → the Approve button is below the screen and no scroll reaches it.

**Nothing under `app/employee/*` or `components/crew/*`. Not touched: the page's words and look, what approving does, the same page shown inside Review & Send (`preview`). No stored row is rewritten.**

## The change

1. **The public page scrolls inside itself, the way the quote's public page does** — its outer element takes `flex: 1, minHeight: 0, height: '100%', overflowY: 'auto'` (keep its padding and background). The `preview` use inside Review & Send stays as it is.
2. **The loading and the error states** stay centred on the screen.
3. **Typing the name on a phone:** with the keyboard up, the name box and the Approve button can still be scrolled into view.

## Checks

**On screen,** testing agent, the TS_ variation's public link (no sign-in):
- phone 390 × 664 and 360 × 640, touch: scroll to the bottom, type a name, tap Approve → "✓ Approved by …"; Decline the same on a second TS_ variation;
- a variation with a long description and eight lines → every part reachable at phone size;
- desktop 1440 × 900 and 1024 × 600: the same page scrolls when it is taller than the window, and looks as before when it is not;
- Review & Send's preview of a variation in the admin app: unchanged;
- the quote, invoice and report public pages: unchanged (check only).

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/variation-approval-scroll-report.md` — the "show it first" result at the top. **No What's new card** — it puts right something a client should always have been able to do. Save to GitHub and Publish are Josh's clicks.
