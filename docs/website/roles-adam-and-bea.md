# Website roles: Adam and Bea

Set by Josh on 18 Dec 2026. Josh's brief: **Adam is lead designer of the website and works on the home page. Bea focuses on the other pages.** Claude filled in the rest from the project's decisions so far. Lines marked *(suggested)* need Josh's OK and are collected at the end.

## In one line each

| Who | Role |
|---|---|
| **Josh** | Owner. Decides what the site says and approves every change before it goes live. |
| **Adam** | Lead designer of the whole website. Owns the **home page**. |
| **Bea** | Owns **every other page**: Features, Pricing, Story, Blog, Find a painter, Start free trial. |
| **Jay (nForce IT)** | Hosting, domains, DNS, email sending and the spam check. Bobby, the owner of nForce IT, is Jay's manager. |

## Who owns what

Paths are inside the repository's `website/` folder.

| Part of the site | Owner | Where it lives | Good to know |
|---|---|---|---|
| **Home page** | Adam | `src/pages/index.astro` | Leave the purple ribbon as it is unless Josh asks. |
| **The look of every page:** colours, fonts, spacing, buttons, cards, two-tone headings | Adam | `src/styles/global.css` | Bea works inside this. Changes here show on every page. |
| **Header and footer** | Adam | `src/components/Header.astro`, `Footer.astro` | They're on every page, so tell Bea before changing them. |
| **Shared building blocks:** button, plan card, screenshot frame, video player, questions list, fade-in | Adam | `src/components/` | Bea uses these. If Bea needs a new one or a change, Bea asks Adam. |
| **Screenshots and videos** | Adam picks; Bea asks for what her pages need | `public/screens/`, `public/clips/`, `src/data/screens.ts` | New recordings come from the app's builder, through Josh. |
| **Features** | Bea | `src/pages/features.astro` | Show which plan each module needs. |
| **Pricing** | Bea | `src/pages/pricing.astro` | Layout and words are Bea's; **the prices and plans are Josh's** (see the shared data row). |
| **Story** | Bea | `src/pages/story.astro` | Josh's own story. Josh said on 4 Nov it "isn't fully developed yet". Bea drafts it with Josh. |
| **Blog:** the list page and the six posts | Bea | `src/pages/blog/`, `src/content/blog/*.md` | Josh approves each post before it's published. |
| **Find a painter** directory | Bea | `src/pages/painters/`, `src/data/directory.ts` | The six sample listings are hidden on the live site until real subscribers replace them. |
| **Start free trial:** the page, the form, the thank-you and error pages | Bea | `src/pages/trial.astro`, `src/pages/trial/`, `src/components/InviteForm.astro` | Form fields change only with Josh's OK. The code that sends the form (`functions/api/invite.js`) is technical: changes go through Jay or Claude Code. |
| **Small pages:** 404 and the email sign-up thank-you | Bea | `src/pages/404.astro`, `src/pages/updates/sent.astro` | |
| **Shared words and data:** plans, prices, menu, questions, feedback | Josh decides; whoever edits tells the other first | `src/data/site.ts` | One change here shows on several pages: home, Pricing and the trial form. |
| **Hosting, domains, email sending** | Jay | Cloudflare dashboard, `wrangler.toml` | Not a design or words job. |
| **Chat box** | Josh | | Off until Josh updates his feature-facts file. |

## Adam's job in more detail

- **Lead designer.** Adam sets the look of every page and keeps it consistent, and has the final say on design questions. Adam reviews every page change for design before it goes to Josh.
- **Home page:** its words, sections and layout. Adam brings proposals to Josh. One parked idea is a home-page job: the headline "Streamline your painting business from bid to final coat, and reclaim your evenings and weekends." It isn't built; mock it up only if Josh brings it back.
- **Keeper of the shared parts:** styles, header, footer and the building blocks. When one changes, Adam checks Bea's pages too and tells Bea.
- **Contact for IT:** Adam talks to Jay about hosting, domains and DNS. This was agreed in the 25 Nov handover.
- **Known issue on the home page (left for Josh):** at 1280px wide and up, the closing steps sit partly on the ribbon and the text is hard to read (contrast about 3.4:1). A frosted panel behind the text would fix it without touching the ribbon.
- **Before the site is promoted:** check in the live app that the home page's claims are true, especially the "Connects to what you already use" band (Xero, OneDrive, Outlook calendar, Gmail, Microsoft 365). Launch checklist step 6 lists them.

## Bea's job in more detail

- **Pages:** Features, Pricing, Story, Blog, Find a painter, Start free trial (with its thank-you and error pages), and 404.
- **Words and layout** on those pages, inside Adam's design. Bea uses the existing building blocks and asks Adam before adding anything new.
- **Facts:** every claim is checked against the project memory and Josh's feature-facts file. Say which plan a feature needs; for example, the Timesheets page is Small business and up, and daily reports are Enterprise.
- **New blog posts** follow the existing six: real screens, a worked "say you…" example, and no invented customers.
- **Before the site is promoted:** check in the live app what Bea's pages claim, especially Pricing's Xero answer, the Files and Calendar cards on Features, and the blog post about files and storage. Launch checklist step 6 lists them.

## Rules for both

- **Josh decides what the site says.** Keep live and planned separate. Never invent customers, reviews, quotes or numbers.
- **Words:** the main button is "Start free trial" (30 days, every plan, no card). Prices are Starter $98, Small business $178 and Enterprise $249 a month plus GST, and a year up front is 10% off. Say "yearly", never "annual". Speak to the reader ("you", "your business"). Avoid tenant, SaaS, platform, AI-powered, revolutionary and seamless. No tester or invite wording. Refund terms belong in the Terms of Service only. Josh's name appears only on the Story page and in the footer's legal line.
- **Design basics:** brand purple `#4B3E86` (hover `#5C4C9E`), page background `#FAF9F6`, text `#1E1C1A`. Fraunces for headings, Inter for body text, IBM Plex Mono for numbers. Purple buttons with white text. Two-tone headings. A 1400px content column. Check every change at phone, tablet, laptop and desktop widths (390, 768, 1024 and 1440px).
- **Screenshots:** use only the Harbourline Painting demo screens, which are real screens with made-up data. Screens 14 and 15 show a demo job over budget in red, and 19 and 20 show test-data clients. They were kept off the main pages on purpose, so ask Adam before using them. Don't use clips 02, 03 or 07 until they're re-recorded.
- **Privacy:** the repository is public, and so is anything pushed to it. Never put passwords, keys, phone numbers or private email addresses there.

## How a change goes live *(suggested)*

1. **Plan it** in the shared chat: say which page or part you're changing, especially if it's shared.
2. **Work on your own branch**, named `adam/<what>` or `bea/<what>` (for example `bea/pricing-questions`). **Never push straight to `claude/sleepy-meitner-rg5ugj`:** anything there goes live on painttradehq.com within minutes.
3. **Check it:** in the `website/` folder, run `npm run build` and then `npm run qa`. QA checks every page at four widths for overflow, broken links, prices and banned words.
4. **Open a pull request** into `claude/sleepy-meitner-rg5ugj`. Adam reviews Bea's changes for design. Bea reviews Adam's for words and typos (fresh eyes).
5. **Josh approves** from screenshots in the shared chat. There's no preview link today; one can be switched on if wanted.
6. **Merge**: Adam, after Josh's OK. The live site updates within minutes, so check painttradehq.com afterwards.
7. **One owner per page.** If you need to touch the other person's page or a shared file, say so in the chat first, so two people don't change the same file at once.

## Where to talk

- **Website words, pages and design:** the shared Claude chat.
- **Hosting, domains, DNS, email sending:** the email thread "Adam and Jay - Paint Trade HQ website (all related communication)". Josh and Bobby are copied, and Bea should be added *(suggested)*.
- **Decisions:** Josh, in the shared chat. Note each one with its date.

## Open jobs at 18 Dec 2026

| Job | Who |
|---|---|
| Check the site's claims in the live app (launch checklist step 6) | Adam for the home page, Bea for the other pages; Josh confirms |
| Re-record video clips 02, 03 and 07 | Josh asks the app's builder; Adam picks where they go |
| Turn on the trial form's email and spam check | Jay, with keys from Josh |
| Update the feature-facts file so the chat box can go on | Josh |
| Point painttradehq.com.au at painttradehq.com | Jay |
| Finish the Story page | Bea drafts, Josh approves |
| Fix the closing steps' contrast on the home page | Adam, without changing the ribbon |

## To confirm with Josh

1. Own branches and pull requests, with Adam merging after Josh's OK.
2. Josh approves from screenshots in the shared chat, or should a preview link be switched on?
3. Adam reviews Bea's design; Bea reviews Adam's words.
4. Add Bea to the IT email thread.
5. Bea owns the trial form's wording and layout; any field change needs Josh.
6. Bea needs to be added to the GitHub repository, as Adam was on 7 Dec, to make changes there.
