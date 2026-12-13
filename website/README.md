# Paint Trade HQ — marketing website

Static Astro site served by a Cloudflare Worker (since 13 Dec 2026; it was built for Cloudflare Pages). The pages, pictures and clips are the Worker's static assets; the Worker's code (`worker/index.js`) runs only for two small routes, `/api/chat` (the chat box) and `/api/invite` (the "Start free trial" form; the path is internal), and hands them to the handlers in `functions/api/`, which are unchanged from the Pages version. Pages: Home, Features, Pricing, Story, Blog, Find a painter (one page per listing), Start your free trial. "Log in" and Terms of Service link to the app.

## Where the words come from

Feature facts trace to **`../docs/website/chat-knowledge.md`** (Josh's file: what the app does today, plans, prices, FAQ, what is *not* live) and **`../docs/website/website-pack.md`** (the builder's handover: assets, legal lines, links, look). Page copy lives in `src/data/site.ts`. The chat box gets the knowledge file verbatim as its system prompt via `scripts/sync-knowledge.mjs`, which runs before every build. **When Josh updates the knowledge file, re-build; never edit `functions/_lib/knowledge.js` by hand.**

## Screenshots and clips

The builder's captures (demo business "Harbourline Painting", 23 Oct 2026) live in `public/screens/` (47 PNGs: admin at 1440×900, some at 1024×900, crew and client pages at 780×1688) and `public/clips/` (8 silent WebM walkthroughs, 25–45 s, 1440×900 except 03 and 05 at 390×844). Slots and captions are in `src/data/screens.ts`; any slot without a file renders a labelled placeholder, so the site always builds.

Clips never autoplay. Each shows a poster frame from `public/clips/posters/` with a play button, and the video loads only when clicked. To cut a new poster:

```sh
ffmpeg -nostdin -y -ss 39.5 -i public/clips/02-new-quote-to-sent.webm -frames:v 1 -q:v 3 public/clips/posters/02-new-quote-to-sent.jpg
```

When a new round changes a screen, replace the file under the same name and re-check the alt text and caption for that slot.

## Run locally

```bash
npm install
npm run dev          # http://localhost:4321 (pages only; /api/* needs the Worker)
npm run build        # syncs knowledge, builds to dist/
npm run dev:worker   # the Worker on Cloudflare's runtime: pages + /api/*, reads .dev.vars
npm run test:functions && npm run test:worker
```

## Deploy (Cloudflare Workers)

`wrangler.toml` is the whole configuration: the Worker `claude-code-paint-trade-hq`, `./dist` as its static assets (`/pricing` serves `pricing.html`, a missing page gets `404.html`, `public/_redirects` and `public/_headers` apply), the Worker's code only on `/api/*`, three Rate Limiting bindings and the KV namespace. Two ways to deploy, same result:

- **From a computer or a Claude session:** `npm run deploy` (builds, then `wrangler deploy`). Needs a Cloudflare API token with the "Edit Cloudflare Workers" permissions for Josh's account, in `CLOUDFLARE_API_TOKEN`.
- **Workers Builds (on every git push; Josh's choice, 13 Dec 2026):** Cloudflare dashboard → Workers & Pages → Create application → Continue with GitHub → `painttradehq/Claude-code-Paint-Trade-HQ`. Path `website`, build command `npm run build`, deploy command `npx wrangler deploy`, production branch `claude/sleepy-meitner-rg5ugj` (or `main` once merged), build watch path `website/*`. No build variables needed: Node comes from `.node-version` (22.23.5; Wrangler needs 22.19+), and the live `PUBLIC_*` settings are committed in `.env.production` (a build variable of the same name overrides it). Builds run the function and Worker tests (`postbuild`) and stop before deploying if one fails. Preview links for other branches are off (`preview_urls = false`). The click-by-click is in `docs/website/launch-checklist.md` step 1.

Then:

1. Secrets on the Worker (dashboard → the Worker → Settings → Variables and secrets, or `npx wrangler secret put NAME`): see `.dev.vars.example`. Add every runtime value as a secret, `APP_LEADS_URL` and `CHAT_MODEL` included (`keep_vars = true` keeps dashboard text variables too, but secrets are the rule). `INVITE_FROM` must be on a domain verified in Resend. Without them the form and chat answer with their fixed "not set up yet" lines.
2. The domain: `painttradehq.com` (Josh, 13 Dec 2026; `.com.au` later; the app stays on `painttradehq.co`), added as a Custom Domain in the dashboard (launch checklist step 3), not in `wrangler.toml`. There is no `workers.dev` address (`workers_dev = false`). `PUBLIC_SITE_URL` in `.env.production` is already `https://painttradehq.com`, so canonical and Open Graph URLs are right.
3. A ceiling on cost before the first visitor: a **spend limit in the Anthropic Console** for the chat key, and a **WAF rate-limiting rule** on the zone for `/api/*` once a domain is on Cloudflare (20 requests per 10 seconds per IP is plenty). The routes also limit per IP themselves (chat 20 a minute, invite 5 a minute, chat leads 2 a minute) with the Rate Limiting bindings in `wrangler.toml`; the one-confirmation-per-address-a-day limit uses the KV namespace (`pthq-website-rate-limits`, created 5 Nov 2026), because a binding's window is 10 or 60 seconds; failing both, an in-memory counter per isolate.
4. Turnstile on the full trial form (`TURNSTILE_SECRET` + `PUBLIC_TURNSTILE_SITE_KEY`) before launch. The chat's mini lead form is exempt; it sits behind the chat's own limits.

## Links into the app (13 Dec 2026)

Three build-time settings, all in `src/data/site.ts`:

| Setting | Values | What it does |
|---|---|---|
| `PUBLIC_APP_URL` | default `https://painttradehq.co` | The app's address. "Log in" goes to `/admin/login`, "Crew log in" to `/crew`, and the app's sign-up page is `/signup`. |
| `PUBLIC_APP_OPEN` | `same-tab` (default), `new-tab`, `embed` | How the app opens. `embed` shows it inside the site at `/app`, under the site's header, with a link to open it in its own tab. |
| `PUBLIC_TRIAL_TARGET` | `form` (default), `app` | Where "Start free trial" goes: the site's own form, or the app's sign-up page. With `app`, the closing steps, the two call-to-action lines and three FAQ answers switch to describe the app's sign-up. |

Switching `PUBLIC_TRIAL_TARGET` to `app` while the chat box is on also needs the trial line in `functions/api/chat.js` (SITE OVERRIDES) changed to match; and Pricing then says to choose the plan in the app, so the app's sign-up should allow that.

`embed` works only if the app allows the site to frame it: the app must send `Content-Security-Policy: frame-ancestors` naming the site's address, and no `X-Frame-Options: DENY` or `SAMEORIGIN`. Even then, Google, Microsoft and Xero refuse to show their sign-in screens inside a frame, and so do the subscription checkout and billing portal, so connecting those or paying fails inside `/app`; and while the site and the app are on different domains, some browsers keep the app's sign-in inside the frame separate from a direct visit. `same-tab` is the usual pattern. `PUBLIC_TRIAL_TARGET=app` should wait until the app's sign-up is open to the public on the site's terms (30 days, every plan, no card): on 13 Dec 2026 the app's sign-up was invite-only.

Both functions refuse requests whose `Origin` header is not this site (a missing or `null` Origin is accepted only when the browser's `Sec-Fetch-Site` says same-origin, so never add a `no-referrer` Referrer-Policy without keeping that), cap request bodies by bytes (32 KB chat, 64 KB invite), and answer every failure with a short fixed line rather than an upstream error. A form POST without JavaScript lands on `/invite/sent` or `/invite/error`; the redirect field is checked before and after resolving, so it can only ever point at a path on this site. Chat-sourced leads skip Turnstile but get a tighter budget (2 a minute per IP); anyone can set that field, so the trade-off is spam volume, not a bypass of validation.

`PUBLIC_CHAT_ENABLED=0` at build time leaves the chat box off every page (for a launch before the Anthropic key exists, or while the knowledge file still describes the tester program). `PUBLIC_SHOW_SAMPLES=0` hides the sample feedback cards and the sample directory listings; with samples shown, the directory pages carry `noindex`. `PUBLIC_*` values are read at build time from `.env` (Astro) or the build's environment (Workers Builds → Build variables), not from `.dev.vars` or the Worker's runtime variables.

`npm run test:functions` exercises both functions in Node with a stubbed network: origin and size guards (including bodies without Content-Length and multi-byte text), honeypot, validation, redirect safety (including dot-segment tricks), rate-limit tiers that throw, Turnstile exemption and budget for chat leads, the email payload, and the chat's message sanitiser. Since 1 Nov 2026 it also covers plan and billing validation, the requester's fixed-text confirmation (one per address a day, finished after the response via `waitUntil`) and the owner-emailed-but-confirmation-failed path.

Adding a route: a new handler in `functions/api/` is not served until it is added to `ROUTES` in `worker/index.js` (Pages did that by itself); `npm run test:worker` fails until it is. `npm run test:worker` checks the Worker's routing in Node: each route reaches its handler with a Pages-style context (`waitUntil` included), other methods get 405 with `Allow`, a trailing slash still matches, and unknown `/api/` paths fall through to the 404 page.

**Tested on Cloudflare's runtime (13 Dec 2026):** `npm run dev:worker` (wrangler 4.173.1, workerd) served the pages with `/pricing` → `pricing.html`, `/pricing.html` → 307 to `/pricing`, `/new` → 301 to `/`, missing pages and unknown `/api/` paths → the 404 page, the `nosniff` and `SAMEORIGIN` headers from `_headers`; `/api/chat` and `/api/invite` compiled (the Anthropic SDK included, with `nodejs_compat`), refused other sites, answered GET with "POST only" and PUT with 405, and without keys fell back to their fixed lines (the no-JavaScript form landed on `/trial/error`). Earlier, on 5 Nov, the Pages version passed the same checks. Real email and real chat replies can only be proven on the deployed site with real keys (launch checklist step 2).

## Rules baked in

- Call to action is always "Start free trial" (30 days, every plan, no card; Josh, 30 Oct 2026). The site never takes sign-ups or payments itself: the form emails the owner, who sets the account up, and sends the requester a fixed-text confirmation (1 Nov 2026). Turnstile should be on before launch because of that email.
- Prices are AUD a month, ex-GST, with the inc-GST figure shown: $98 / $178 / $249 (Josh, 30 Oct 2026), or a year up front for 10% off (Josh, 1 Nov 2026; `yearly()` in `src/data/site.ts` and `yearlyOf()` in the invite function must agree).
- No Privacy link (Terms §5 covers data). Footer: "© 2026 Josh Sano Painting and Decorating, trading as Paint Trade HQ".
- "Log in" (header, phone menu, footer) and "Crew log in" (footer) go to the app, opened as `PUBLIC_APP_OPEN` says (13 Dec 2026, reversing the 1 Nov no-sign-in-links rule). Moving the app itself onto the website's domain is still parked (`docs/parking-lot.md` row 4).
- Buttons are solid accent with white text. Tokens mirror the app's `theme/tokens.ts`.
