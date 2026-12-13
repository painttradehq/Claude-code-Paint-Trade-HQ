# Website launch checklist (Josh's side)

What has to happen for the website to be live (its domain is being settled: see step 3). Everything in the code is done, reviewed and pushed on branch `claude/sleepy-meitner-rg5ugj`. Since 13 Dec 2026 the site runs as a Cloudflare Worker (step 1).

## What the three services are for

| Service | What it does on the website | Needed to go live? | Without it |
|---|---|---|---|
| **Cloudflare** (free plan) | The shelf the site sits on: serves the pages, pictures and clips, and runs the two small programs behind the chat box and the free-trial form. | **Yes.** Nothing is public without a host. | No website. |
| **Resend** | The postman for the "Start free trial" form: a web page cannot send email by itself, so a program on the host sends it through Resend to software@joshsano.com.au. The app already uses this account and the domain is verified. | No. Add it any time. | The form shows "Email isn't set up yet, please email software@joshsano.com.au". |
| **Anthropic** | The brain behind the chat box, the same service that powers Lucy. Each visitor question is sent to Claude with the knowledge file. | No. Add it any time. | The chat box says "not switched on yet" and points to email, or set `PUBLIC_CHAT_ENABLED=0` and the box is left off the pages entirely. |

So the minimum is Cloudflare. The two keys are a two-minute paste each, with no code change, whenever you make them. They are new keys on accounts you already have, so the website's spending can be capped separately from the app's.

Allow about an hour for the Cloudflare part, mostly waiting on DNS.

## 0. Branch (say the word)

Cloudflare builds from one branch. Either tell Claude to open a pull request so the website lands on `main`, or in step 1 set the production branch to `claude/sleepy-meitner-rg5ugj` for now. Merging to `main` is the tidier choice.

## 1. Cloudflare Worker (15 min)

> **Changed on 13 Dec 2026:** the site now runs as a **Cloudflare Worker** with static assets, not a Pages project (Cloudflare's recommended setup for new sites; it also allows proper rate limiting). `website/wrangler.toml` holds the whole configuration, so the steps are short. The old Pages steps are gone.

**Already done from Claude's side:** the storage the form and chat use for their spam limits (a KV namespace called `pthq-website-rate-limits`, created 5 Nov 2026) is wired into `website/wrangler.toml`; the Rate Limiting bindings are declared there too. On 13 Dec Claude's Cloudflare connector confirmed it is in your account (software@joshsano.com.au), which had no Workers, Pages projects or domains yet, and no `workers.dev` address.

Pick one way to deploy (both give the same site):

**A. Workers Builds, deploys on every push (Josh's choice, 13 Dec 2026).**

1. Cloudflare dashboard → **Workers & Pages → Create application → Continue with GitHub** (import a repository). Let Cloudflare's GitHub app see the `painttradehq` account (only the repo `Claude-code-Paint-Trade-HQ` is enough) and pick that repo.
2. **Project name:** Cloudflare filled in `claude-code-paint-trade-hq` from the repo name on 13 Dec, and `name` in `website/wrangler.toml` was changed to match (a build fails if they differ). Build command `npm run build`. Deploy command `npx wrangler deploy`.
3. **Advanced settings → Path: `website`.** No build variables are needed: the Node version comes from `website/.node-version` (22.23.5; Wrangler needs 22.19 or later), and the live settings (painttradehq.com as the address, chat off, samples hidden, Log in in the same tab, Start free trial to the site's form) are in `website/.env.production`. A build variable with the same name overrides a line there. Every build also runs the form and Worker tests (`postbuild`) and stops before deploying if one fails.
4. **Deploy.** The first build runs on the repo's default branch, `main`, which does not hold the website yet, so it fails. That is expected.
5. The new Worker → **Settings → Build → Branch control**: set the production branch to `claude/sleepy-meitner-rg5ugj` (or `main` once the website is merged there), and turn off builds for non-production branches (preview links are off too: `preview_urls = false`, and a preview would not get the form's secrets or limits anyway) (Josh's other Claude chats push to other branches of the same repo many times a day). **Build watch paths**: include `website/*`. Then start a build again (Deployments → the failed build → Retry, or push any change).
6. The site has no `workers.dev` address (`workers_dev = false`, Josh: no temporary address). It appears on painttradehq.com in step 3.

**B. Deploy from a Claude session or a computer.** Whoever holds a Cloudflare API token for your account ("Edit Cloudflare Workers" template; My Profile → API Tokens → Create Token) runs `npm run deploy` in `website/`; it builds with the same `.env.production`, so it gives the same site as A. Adam does not need one. In a Claude session the token goes into the secure credential form, never into the chat. `website/wrangler.toml` pins your account id, so a token that reaches several accounts (for example Bobby's) still deploys to yours.

## 2. Secrets (10 min)

On the Worker: dashboard → **Workers & Pages → claude-code-paint-trade-hq → Settings → Variables and secrets** (or `npx wrangler secret put NAME`). Add these, and any other runtime value such as `APP_LEADS_URL` or `CHAT_MODEL`, as **secrets** (encrypted), never as plain text:

| Name | Value | Where it comes from |
|---|---|---|
| `ANTHROPIC_API_KEY` | a new key, made for the website only | console.anthropic.com → API keys → Create key, name it "website chat". Then **Settings → Limits**: set a monthly spend limit for the organisation (start low, e.g. $20) so a bot can never run it up. |
| `RESEND_API_KEY` | a new key with **sending access only**, restricted to the domain `painttradehq.co` | resend.com → API keys → Create |
| `INVITE_FROM` | `Paint Trade HQ website <website@painttradehq.co>` | the domain is already verified in Resend |
| `INVITE_TO` | `software@joshsano.com.au` | optional; this is the default anyway |

A secret takes effect when the Worker's next version is deployed (the dashboard deploys it when you save). The `PUBLIC_*` settings are different: Astro reads them while building, so they are **build variables** (step 1), and changing one needs a rebuild (push a commit, or Deployments → Retry build).

Leave `APP_LEADS_URL` unset for now. **Set up Turnstile before launch** (free, 5 minutes): Cloudflare dashboard → **Turnstile → Add site** (the site's domain once it is decided, plus the `workers.dev` address for testing; widget mode Managed) → copy the **site key** into the build variable `PUBLIC_TURNSTILE_SITE_KEY` and the **secret key** into the secret `TURNSTILE_SECRET`, then rebuild. Since 1 Nov 2026 the form emails a confirmation to whatever address a visitor types, and Turnstile is what stops a script using that to send strangers mail from your domain (the function also allows one confirmation per address a day). Keep `PUBLIC_CHAT_ENABLED` = `0` until step 5 is done; the chat box then stays off the pages. (The chat function carries a dated overrides block with the new prices and trial, so it would not contradict the pages, but the rest of its answers still come from the old file.)

Test on painttradehq.com once step 3 is done (there is no `workers.dev` address), or locally with `npm run dev:worker`: fill in the free-trial form with your own email and check it arrives (and, once the knowledge file is updated and the chat is on, ask the chat box "What does it cost?"). Samples are already hidden on the live build (`PUBLIC_SHOW_SAMPLES=0` in `website/.env.production`).

## 3. Domain (5 min)

**13 Dec 2026 (Josh): the website goes on `painttradehq.com`; `painttradehq.com.au` is to be revisited later; the app stays on `painttradehq.co`** (the site's Log in goes there). This replaces the 5 Nov layout (website and app both on `.co`) for now. Both `.com` zones were added to Cloudflare on 13 Dec; `painttradehq.com` was **active** the same day.

1. The Worker → **Settings → Domains & Routes → Add → Custom domain** → `painttradehq.com`. The zone still holds GoDaddy's two parking records for the bare domain (`A 15.197.148.33` and `A 3.33.130.190`); the custom domain replaces them, or delete them under DNS first. Cloudflare then makes the DNS record and the certificate itself. The domain is not listed in `website/wrangler.toml` on purpose: a deploy from the build server would replace DNS records for any domain listed there without asking, and with none listed it leaves this dashboard setting alone.
2. **www:** keep the existing `www` CNAME (proxied) and add **Rules → Redirect Rules → Create rule** (the "Redirect from WWW to root" template): `www.painttradehq.com` → `https://painttradehq.com`, 301, path and query string kept.
3. **painttradehq.com.au → painttradehq.com (301).** The first `.com.au` zone (added 13 Dec, assigned merlin/sneh) was removed later that day, so start again:
   1. Cloudflare → **Add a domain** → `painttradehq.com.au` → Free plan → continue past the DNS scan. Write down the **two nameservers Cloudflare shows for this zone**; they may differ from the `.com` pair (finley/marjory), and only this zone's own pair works.
   2. GoDaddy → **My Products → painttradehq.com.au → DNS → Nameservers → Change → I'll use my own nameservers** → replace whatever is there with the two from step 1 → Save.
   3. Cloudflare → the `.com.au` zone → **Check nameservers now**. It turns **Active** in minutes to a few hours (Cloudflare emails when it does).
   4. **DNS** (the `.com.au` zone): delete GoDaddy's two parking `A` records (`15.197.148.33`, `3.33.130.190`) and the `_domainconnect` CNAME; add **AAAA, Name `@`, IPv6 `100::`, Proxied (orange cloud)**; keep `www` as a proxied CNAME to `painttradehq.com.au` (or add **AAAA `www` `100::` Proxied**); keep the `_dmarc` TXT. `100::` is Cloudflare's placeholder for a name that only redirects.
   5. **Rules → Redirect Rules → Create rule**: name ".com.au to painttradehq.com"; when **All incoming requests**; then **Dynamic**, expression `concat("https://painttradehq.com", http.request.uri.path)`, status **301**, **Preserve query string** ticked → Deploy.
   6. **SSL/TLS → Edge Certificates**: the Universal certificate is issued by itself once the zone is active (up to about a day); until then `https://painttradehq.com.au` shows a certificate warning, while `http://` already redirects. Optional: turn on Always Use HTTPS.
   7. Test: `http://painttradehq.com.au/pricing` and `https://www.painttradehq.com.au/` should land on `https://painttradehq.com/pricing` and `https://painttradehq.com/`.

## 4. One protective rule (3 min)

**Security → WAF → Rate limiting rules → Create**: if URI path starts with `/api/`, more than **20 requests per 10 seconds** from the same IP → **Block** for the longest period the plan allows. This sits in front of the functions' own limits.

## 5. The knowledge file (2 min)

The pages changed on 30 Oct (30-day free trial on every plan, $98 / $178 / $249, no tester wording) but the chat box still answers from `docs/website/chat-knowledge.md` (your `website-chat-knowledge.md`), which says tester program, $59 / $179 and a 14-day trial on Enterprise. Update §0, §6, §9, §10 and §11 (and add that crew sign-in is on every plan) and send the file again. Until then keep `PUBLIC_CHAT_ENABLED` = `0` so the chat box stays off the pages.

Also in §10 (1 Nov 2026): drop "what software they use today"; add "which plan (Starter, Small business, Enterprise, or not sure) and whether they would rather pay monthly or yearly"; and note that the site emails each requester a fixed confirmation as soon as the form is sent. In §6, replace "Monthly only, no annual price yet" with the yearly option: a year up front is 10% less than twelve monthly payments ($1,058.40 / $1,922.40 / $2,689.20 ex-GST); extra seats stay monthly.

## 6. Check what the home page promises (4 Nov 2026, 15 min in the live app)

On 4 Nov you said to write the home page as if everything is connected by go-live ("by the time we go live it's all gonna be connected"). So the home page now says the items below work. On 23 Oct, when the knowledge file was written, they did not. Before the site goes public, try each one in the live app. **If any one isn't working on launch day, tell Claude and that line comes off the page** (a few minutes each). A page that promises Xero to a painter who then can't connect it costs more than leaving Xero off.

| The home page says | Where on the site | Try this in the live app | Knowledge file on 23 Oct |
|---|---|---|---|
| Xero connects from your settings | Works-with strip, the dark connections band ("Your calendar, your email, your files and Xero…") and its "What connecting them gets you" card, the question "Does it connect to Xero or MYOB?" (also on Pricing) | Settings › Business › Accounting: Xero connects and stays connected | §4.7, §9, §11: "not yet set up on the server" |
| OneDrive | Strip, dark band | Settings › Business › Files & storage: OneDrive connects and a job photo lands in it | §9: "Not yet" |
| Outlook calendar | Strip, dark band | Calendar settings: Outlook connects and your events show | §9: "Not yet" |
| Choose your plan on the app's Billing page | The question "What happens when the 30 days are up?" | Billing page is switched on, shows $98 / $178 / $249, and offers a year up front at 10% off | §6: "built but not switched on" |
| Gmail, Microsoft 365, Google Calendar, Google Drive | Strip, dark band | Connect each once | Live on 23 Oct; a quick check is enough |

So the site doesn't contradict itself, the same assumption was carried to the other pages that mentioned these services on 4 Nov: the Features page (Files and storage: "our cloud, your own Google Drive or OneDrive"; Calendar: "Google Calendar or Outlook") and the blog post "Where your photos and paperwork live" (OneDrive "from the same page"). **If one of them isn't live on launch day, every place it appears comes off together:** the home page strip, dark band and its "What connecting them gets you" card, the Xero answer (home and Pricing), the day-31 answer (Billing page), the two Features modules and the blog post.

Still to sort, whichever way it goes:

- Screen 33 (Settings › Files & storage) showed OneDrive and Xero "not set up on this server yet" on 23 Oct. On 4 Nov it was cropped above those two rows for the Features viewer and the files blog post (picture and cover), so it shows our cloud and a connected Google Drive only. Once OneDrive and Xero are connected, ask the builder for a fresh full screen 33.
- The knowledge file: §4.7, §9 and §11 on Xero, §4.8 and §9 on Outlook and OneDrive, §6 and §9 on billing. Until you change them and re-send the file, the chat box would say "not yet" to a question the home page answers "yes". Keep `PUBLIC_CHAT_ENABLED` = `0` until then.

- **The Terms of Service before billing goes on.** Terms v1.2 (22 Oct) were written for the free tester program: they say no fee is charged and, apart from §2's promise of 30 days' notice and your consent before any paid plan, have nothing on fees, cancelling or refunds. Before the first painter pays, the Terms need a fees, cancelling and refunds section (your lawyer; the refund on a prepaid year is still undecided). Until then the site says nothing about cancelling or refunds; the only pointer to the Terms is "Ending your account is covered in the Terms of Service", which §11 does cover.

**Videos to re-record (ask the builder, same demo business, any made-up client email such as mia@example.com):** the home page's "Watch it work" section was removed on 22 Nov, so today only clip 02 plays on the site (the Quotes card on the Features page). Re-record 02, 03 and 07 before any of them is used again.

| Clip | What shows that shouldn't |
|---|---|
| 02, quote to sent | Opens on a sign-in screen with a test login typed in (alpha.owner@test.pthq.local); the client card and the Review & Send "To" line show "delivered@resend.dev" (a supplier's test address); it ends on "Estimate sent! Emailed delivered@resend.dev" with the builder's preview link (pthq-replica.preview.emergentagent.com). Its cover picture was swapped on 4 Nov for a clean frame; the video itself can't be fixed from this side. |
| 03, client accepts | "delivered@resend.dev" under the client's name on the quote, the whole way through. |
| 07, invoice and payment | The demo invoice shows a red "150% of the quote · over the quote" warning, which reads like a billing mistake. |
| 05, crew clock-in | Fine. |

Until 02 is re-recorded, the cheaper option is to swap the Features page's Quotes clip for a cropped screen. Your call.

## After launch

- Check the invite emails land in the inbox, not spam, for the first few days.
- Watch the Anthropic Console usage for the first week; raise or lower the cap.
- When the app team confirms `POST /api/signup-leads` is live at the current round, set `APP_LEADS_URL` to file leads in the app as well as by email.
