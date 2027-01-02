# Crew app — parking lot (checked against the code, 18 Oct 2026)

Josh's items from 18 Oct, each checked against the clone (commit `dae9a2f`) and the C1–C5 reports. "Today" = what is live after C3; C4 is building; C5 is specified, not sent.

## 1. Do crew get notifications on their phone?

**No push exists.** There is no push-token registration anywhere (frontend or backend; grep `push_token`, `expo-notifications`: nothing). Every "notification" to the crew is a row in the `notifications` collection that the phone shows when it opens Today or the Inbox (C1 polls on open). The three triggers that write such rows: a contract issued or a reminder (`contract_sent`, `contract_reminder`), an equipment request outcome, a daily-report reply (`daily_report_feedback`). The daily-report route says it in a comment: "the crew app has no push-token registration yet, so there is nothing to send to; in-app only" (`routes/daily_reports.py:502`). The 8 AM / 4 PM clock reminders are also in-app rows.

**Plan:** C7 (handover §7) — `expo-notifications` + `expo-device` on the phone, a token route on the backend, the three existing triggers plus the clock reminders sent as push; web push for the installed web app on Android and on iOS 16.4+ when added to the home screen. Nothing before C7 reaches a locked phone.

## 2. Is GPS tied to sign-in and sign-out, and is sign-in limited to the site?

**Tied, yes. Limited, no — by your own decision in C3.** What C3 built (live): the phone takes one position at sign-in and one at sign-out; the sign-in carries the job's id, the backend measures the distance from the job's pin and compares it with the radius; a sign-in further than the radius is **recorded and flagged "off site"** with the distance, shown to the crew member in amber ("820 m off site · Further than 100 m from the job. Your hours still count; your employer sees the distance.") and to you in Timesheets (chip, banner, drawer). It is never refused. On 13 Oct you chose option **3a "allow + show + flag"** over "block" for C3.

Radius today: the owner's setting `gps_radius_m` (default **100 m**, in Settings › Operations), or a per-job `geofence_radius_m` on the job; a job with the per-job value set to "none" has no geofence.

**Sign-out: no geofence.** The sign-out stores the position raw and does not measure the distance (`routes/timeclock.py:193–225`). Only the sign-in is checked.

What you asked for on 18 Oct — **crew can only sign in (and out) within about 10–30 m of the site** — is a change on two counts: block instead of flag, and sign-out checked too. Two facts to weigh before deciding:
- Phone GPS is typically accurate to 5–20 m outdoors and 20–50 m or worse inside a house, under a roof or between buildings. A hard 10–30 m block will refuse real sign-ins from inside the job and from the street outside a deep block; a 50–100 m block rarely does.
- A crew member with no position (permission denied, no fix) signs in today as "No GPS" (your Privacy Policy promise). A hard block would have to refuse them, or let them through unverified — which is the flag model again.

**Options, one line to pick:** (a) keep allow + flag (as built); (b) **soft block**: outside the radius the sign-in asks "You're 820 m from the job — sign in anyway?" and records the answer and the distance (the owner still sees it flagged); (c) hard block at the owner's radius, sign-out too, with "No GPS" refused. Radius stays the owner's setting (you can set it to 30 m yourself today). Whichever you pick is a small C-round or rides C6/C7.

## 3. The patterns: how a crew member comes into the app

### 3a. The owner adds the employee (Team › Add)
1. The owner fills name, role, employment type, email, phone, a **temporary password** (generated or typed, at least 8 characters) and ticks "send invite" or not.
2. The backend creates the record with `onboarding_complete: false`, `agreed_to_terms: false`; if "send invite" was ticked, an email goes to the crew member: "{Business} has added you to Paint Trade HQ. Open the app: {app}/employee/login. Login: {email}. Temporary password: {password}. Log in, finish their details and upload your documents." (The email carries the password in clear text; that is as built.)
3. The crew member opens `/employee/login` (or `/crew`), signs in with the temporary password.
4. **Today:** they land on Today straight away and can never change the temporary password (no route exists); the owner sees them as "Pending onboarding" until they edit their own profile — and the Profile screen today can wipe their documents on save. **After C5:** the crew layout sends them to the onboarding wizard in "finish" mode: Welcome with your video, details to confirm (email read-only), temporary password + new password, photo, documents, your team page, the Terms/Privacy tick, "I'm done" → Today. The owner then sees them as onboarded with their documents.
5. From then on the normal app. **No "forgot password"** for crew exists (and the owner cannot reset one); C5 adds "Change password" on Profile; a reset-by-email is a later round.

### 3b. The crew member scans the QR or opens the link (self-registration)
1. The owner opens Team › **Invite link** (one dialog): it shows a QR code and the link `{app}/employee/onboarding?admin={business id}&code={code}`, with **Copy** and **New link** (rotates the code; the old link stops working) and the line "New starters scan this or open the link, fill in their details and land on your team as Pending."
2. **One code per business, not per employee.** The link is general: anyone with it can register under that business until the owner rotates it. There is no per-employee QR and nothing ties a registration to a particular person the owner expected. (The employee page's "Copy invite link" action copies the same general link.)
3. **Today** the wizard opens on a welcome step with a video placeholder that cannot play, then personal details, photo, documents, a Sano-only "Team culture" page and a Sano-only "Employment agreement" with a typed signature that is thrown away; a dead link is only found out after the last step. **After C5:** the link is checked first (a dead link stops on one screen), the welcome shows **your business name, your video and your notes** (title, intro and sections — culture, values, an introduction of the company; empty until the owner's Settings card exists, except your business which is seeded with the current text), then details (15+), photo, documents, your team page, the Terms/Privacy tick, Done → Sign in.
4. They sign in with the email and password they chose; the owner sees them as onboarded with their documents and the Terms acceptance recorded.

### 3c. Creating, copying and sending the QR
- **Creating:** automatic — the first time the owner opens Invite link, the code is made; it stays until "New link".
- **Copying:** "Copy" copies the link text; the QR image is on screen to print or screenshot (no "download QR" button).
- **Sending:** there is **no send button** — no SMS, no email of the invite from the app. The owner pastes the copied link into their own text message or email. The "Email" and "Call" buttons on an employee's page open the phone's mail and dialler for that person, not the invite.
- **Parking-lot item (admin chat):** a "Send invite" action in the Invite link dialog — SMS via Twilio and email via Resend with the link, and a "Download QR" button for the poster. Small admin round.

### 3d. The owner's settings for the crew-side welcome (video, notes, their order)
Not built; never existed (the text was typed into the crew app's code). C5 adds the per-business field the phone reads and seeds your business; the owner's Settings card is the admin chat's paired item (brief in `c5-documents-notes.md` §7). Until it exists, other businesses show the wizard without a video or a team page.

## Open decisions for Josh
1. Geofence: (a) allow + flag (as built), (b) soft block with "sign in anyway?", (c) hard block, sign-out included. Radius value is yours in Settings either way.
2. Whether the admin chat's next small round is the crew-welcome Settings card plus "Send invite" (SMS/email) and "Download QR".

## Decisions and options (18 Oct)

**Geofence: Josh picked (b) soft block.** *(21 Oct: prototyped and specified as Follow-up D — `c3-followup-d-notes.md`; sign-in and sign-out; waits on the Round 79 field names.)* To build as a short crew follow-up after C5 (it touches the clock card, `routes/timeclock.py` and one line of the owner's drawer): outside the radius the card shows **"You're {dist} from the job. Sign in anyway?"** with **Sign in anyway** / **Cancel**; the record stores `off_site_confirmed: true`; the owner's Timesheets drawer reads "Off-site sign-in · {dist} from the job · confirmed by {first name}" (admin chat, one string). Two sub-choices for Josh: **(b1)** ask at sign-in only (as the geofence runs today) or **(b2)** measure sign-out too and ask the same there; and for **no GPS**: ask **"We can't find your location. Sign in anyway?"** (recommended — keeps the Privacy Policy promise) or refuse.

### Options to improve the rest

**Push (C7)**
1. **Web push for the installed crew app** — Android Chrome now; iPhone only when the app is added to the Home Screen (iOS 16.4+). No store, no accounts. The C7 default.
2. **Native push through Expo** — reliable on every phone, needs the store build (C8). C7 can ship the backend token route so C8 only adds the phone side.
3. **SMS fallback via Twilio** for the two that must land: a document to sign and the clock reminders. Costs per message; needs the Twilio sender set up.
4. **Which events**: the three that exist (document sent or reminder, equipment outcome, daily-report reply), the clock reminders, plus two that have no notification today — **"You're on a new job"** when the owner assigns them, and **"Your document was countersigned"**. Recommendation: 1 + the token route from 2 + the two new events; 3 later if crews miss things.

**The owner-adds-employee flow**
1. The invite email's link opens the crew sign-in with the email filled in — one tap instead of typing.
2. **Replace the temporary password with a one-time sign-in link**: the crew member taps it and lands in the finish wizard, sets their own password there; no password in an email. Safer and simpler. Needs a token route and an expiry (7 days).
3. **Invite by SMS** (Twilio) as well as email — painters read texts, not email. Same link.
4. The owner's Team page shows "Invited · not finished" with **Resend invite** (admin chat). Recommendation: 2 + 3 as the invite round (crew + admin chats together), 4 with it.

**One general QR vs one per person**
1. **Keep the general QR, add owner approval**: a new registration waits as "Pending approval"; the crew member sees "Waiting for {business} to approve you" and nothing else; the owner approves from the Team page. Stops strangers with the poster from joining.
2. **Per-person invites**: the owner adds the person (name, phone or email) and sends them their own link or QR; the registration attaches to that record. With the option above this becomes **one flow with two doors**: a personal invite for known hires, the general poster QR for walk-ups (with approval). The temporary password disappears.
3. Expire the general code after 30 days or after N uses (owner setting). Recommendation: 1 + 2.

**Copy and send the QR**
1. **Send invite** from the dialog: SMS (Twilio) or email (Resend) with the link.
2. **Download QR** (PNG) and a **printable A4 poster** "Join {business} on Paint Trade HQ Crew — scan to start" with the business name and the QR.
3. On a phone, the owner's share sheet (`navigator.share`) for the link. Recommendation: all three; small admin round.

**The welcome settings card (video + notes)**
1. **Plain pages** as prototyped: a YouTube link (unlisted is fine), a title, an intro, ordered sections with lines. Simplest; no storage.
2. **"Must read" sections**: the owner marks sections as must-read; the crew member taps **Got it** on each (recorded as `welcome_acknowledged_at`, the way coaching notes are); the owner sees who has read what. Gives Josh's "importance".
3. **Uploaded video** instead of YouTube: storage and bandwidth on the platform; later, if YouTube is a problem for owners.
4. A short **welcome note** from the owner in their own words at the top of the first step. Recommendation: 1 now (C5 + the admin card), 2 as a follow-up once owners use it; 4 is cheap and can ride the admin card.

### Suggested order
C4 report → C5 (documents) → the soft-block follow-up → C6 (learn and gear) → C7 (push + the two new events) → the invite round (one-time link, SMS, approval, per-person, send/poster; crew + admin chats) → C8 (store). The admin chat's small rounds alongside: the welcome card, Send invite + Download QR.

## Josh's decisions, 18 Oct (the plan from here)

1. **Flagged sign-in** (Josh: call it "flagged", not "soft block"): outside the radius the phone asks **"You're {dist} from the job. Sign in anyway?"**; the sign-in stays flagged off site for the owner, and the record notes the crew member confirmed. **Sign-out measured and asked the same way** (b2). No GPS: the same question with "We can't find your location." A short crew follow-up straight after C5; one string in the owner's drawer (admin chat).
2. **Push**: web push for the installed crew app (Android now, iPhone once on the Home Screen) — **after the rounds are checked and working**, C7. Native push via Expo: explore later (C8). **No SMS fallback.** Events: the existing three, the clock reminders, plus **"You're on a new job"** and **"Your document was countersigned"**.
3. **Invite round (both chats)**: the invite link opens the sign-in with the email filled; a **one-time sign-in link replaces the temporary password** (tap → the finish wizard → set a password); invites go by **SMS and email**; the owner's Team page shows "Invited · not finished" with **Resend invite**. Until then C5's finish path uses the temporary password.
4. **Poster QR + owner approval**: a registration from the general QR waits as **"Pending approval"**; the owner is asked **in the app (a pop-up on screen) and by push on their phone when the app isn't open**. (Admin push is the admin side of C7's backend.) Per-person QR codes: **not needed**.
5. **Send invite** by SMS or email from the Invite dialog, **Download QR** and an **A4 poster** with the business name: yes, one small admin round.
6. **A welcome note** in the owner's own words at the top of the first onboarding step: yes — in C5 (`crew_welcome.note`, shown as "A note from {first name}") and on the admin card.

**Order:** C4 report → C5 → flagged sign-in follow-up → C6 (learn and gear) → C7 (web push + token route, the two new events, admin approval push) → the invite round (one-time link, SMS + email, approval, Resend) → C8. Admin-chat rounds alongside: the Crew welcome card (note, video, title, intro, sections), Send invite + Download QR + poster, the "Invited · not finished" row.


## 21 Oct — five more items, checked

**1. Weather on the crew app.** The admin home's weather strip is Open-Meteo (free, no key), one reading per suburb that has a live project, fetched by `services/dashboard_home.weather_areas` and cached; the business location is the fallback. The crew app has none; the daily report's weather chips are typed by hand. **Option:** Today's job card gets one line "{emoji} {temp}° · {condition} · {rain}% rain" for the job's suburb (the same helper, a crew route `GET /weather/today?project_id=`), and the daily-report weather chips are preselected from it (the crew can change them). Rides the flagged-sign-in follow-up or C6. Recommendation: yes, both. *(21 Oct: both prototyped in Follow-up D — the Today line and the report chips — `c3-followup-d-notes.md` §4.)*

**2. The address finder.** It is Google Places Autocomplete through the backend (`/geo/suggest`, session-based, biased to 50 km around the business, from 3 characters), so it already guesses as you type — when `GOOGLE_PLACES_API_KEY` is set. Without the key, `/geo/status` says "not configured" and the field is plain text: nothing comes up unless you type the whole address yourself, which matches what Josh saw. The job pin's fallback geocoder (Open-Meteo) is suburb-level and exact. **Check:** is the Places key set on the preview and on production? If it is and the box still needs the exact address, the admin chat looks at the field; if it is not, setting the key is the fix. (Item 5 below.)

**3. The crew-side settings page (admin chat, Round 79 — built 21 Oct).** From the job's trajectory: Settings › Crew app with the owner's decisions "50 m default, 30 m minimum, rule flag; invites stay on Employees; video by upload only"; `app/employee/*` untouched; "the routes the crew will call are built here"; spec `memory/specs/round-79-crew-settings.md`, prototype `memory/specs/round-79/settings-crew-app.html`, report `memory/reports/round-79-report.md`; the old `gps_radius_m` in Operations is no longer written. **For the crew chat:** C5's welcome content (§6) must use Round 79's fields and routes, the video is an uploaded file (played with `expo-av`, installed, not YouTube), and the flagged-sign-in follow-up reads the new distance and rule. I need the Round 79 spec text (Josh pastes it, or says the word and I ask the job for it).

**4. Onboarding from the very beginning — the rule set** (also in `c5-documents-notes.md` §4):
- A new starter opens the owner's link or scans the poster QR → the link is checked → Welcome (the owner's note, video, "You'll need") → About you → Photo → Documents → Our team → Agree → Done → Sign in. (Later: "Pending approval" before the first sign-in.)
- The owner adds the person first (temporary password now; a one-time link later) → the invite email → they sign in → the same wizard in finish mode (details, new password, photo, documents, Our team, Agree) → Today.
- **Both at once** — the owner added them and they also scan the QR: registering stops at Join with "That email is already on {business}. If {owner} added you, sign in with the password from your email and finish setting up there." and a Sign in button; signing in sends them to the finish wizard. The other way round (they registered, then the owner tries to add them) the owner's Add says "Employee with this email already exists" (as built, admin side).
- Nothing in the app lets two records exist for one email.

**5. Connectors on the preview and the published app.** Not checkable from this chat; it is a platform check. The 14 Oct production deploy verified Resend (a real send). Unknown on production: Google Places (`GOOGLE_PLACES_API_KEY`), Google Drive / Calendar OAuth (client id, secret, redirect URIs), Twilio, Stripe, the GCS bucket for documents. **Recommendation (admin chat):** a Settings › Connections card that shows each provider as Connected / Not set up per environment, read from the server (key present + a test call), so Josh sees it without asking. Until then the admin chat asks the job for a one-off "connections status" readout on preview and production.

## 23 Oct — more scope detail on the crew job page (Josh's screenshot of The work)

Josh wants the crew to see as much of the job and scope as possible. Checked against the C2 route and the quote data (`models/estimate.py`, `c2-jobs-notes.md` §3):
- **Already in the quote, not shown** (crew-only follow-up, two allow-list additions on `GET /projects/mine/{id}` + the page): the per-item `note` and `condition`; the quote photos with pins and notes tied to an area or line (`PhotoData.area_id/line_id/marks/note`); paint quantities and pack sizes; the `scope_summary` paragraph (C2 kept it off as "the quote's wording" — show behind an owner switch like `crew_visible`); planned labour hours per area (`EstimateItem.time`; owner switch). **Open for Josh:** planned hours on at all? scope summary on or off by default?
- **Needs the builder too** (both chats): a crew-notes box per area in the quote builder → shown under that area.
- **Later, "Scope and progress"**: each quoted line tickable by the crew; the owner sees progress; the daily report's "what was done" starts from the ticked lines.
- Recommended order: the first group as **C2 follow-up E** straight after C6; the rest after C7.

## 23 Oct — password reset by email code (C5 follow-up F) — prototyped and specified
Josh: "changing password also needs to be done by email. like sending a code to the email and crew use that code to set a new pass." → `c5-followup-f-notes.md`: sign-in "Forgot password?" and Profile › Change password "Send me a code" → 6-digit code by email, 15 min, single use, 5 tries, mirrors the admin reset; rides with D after C5. Open: SMS as well (recommend no); owner sees a "password reset" history row (not this round).

## 23 Oct — consent between the business and its crew (Josh's question; assessed, not built)
Josh: "do we need to create some sort of consent form in the app for the crew side that protects the admin from the crew or otherwise, like what we have between me and subscribers?" Answer given 23 Oct: the crew ↔ Paint Trade HQ layer is C5's "Before you join" step (three facts + the Terms/Privacy tick, versioned and stamped). The business ↔ crew layer is the employer's own (employment contract, policies, a location/app-use notice) and goes through Contracts as a signed document; Paint Trade HQ can supply a template ("Crew app and location notice") for the lawyer to check. Surveillance law makes the location notice real: Victoria needs consent, NSW 14 days' written notice. Parked: a platform template for Contracts (admin chat) + an "Acknowledged" document type; the lawyer's review of the template.

## 23 Oct — crew consent tick (Josh's proposal) — answered, prototyped as a C5 amendment
Josh: a tick "that says we have a right to store, use your details such as sending email or text, record keeping" + "a link that you can have the writing in a template page". Decision: the one tick stays; a fourth fact ("Emails, texts and records") + "Read the full crew notice" → `/crew-notice`, a platform page with the business name filled in, also in Me's footer; `notice_version` stored. Spec in `c5-followup-f-notes.md` §8. Lawyer items: the notice text (v1 draft), the IP in the acceptance record, NSW s 10 coverage, privacy.md crew gaps (listed in §8). Admin/platform: SMS Sender ID Register for Twilio before any branded crew SMS.

## 25 Oct — after C5 (from the report)
- Admin chat: 101 `private_files` rows whose `owner_admin_id` is no longer an admin (estimate_media / update_picture, 14–25 Oct tester runs) — a cleanup for the platform's storage tools.
- D round carries: draft n 26 card title → the draft's own title; its body's `{business_name}` → "your business"; verify the switches via `PUT /admin/crew-app-settings` and the welcome video via the admin upload route (C5 items 10 and 11).
- C5 silence 1 (invite link opened while signed in as someone else runs the public wizard): leave. Silence 6 (pre-C5 crew with no temporary password): follow-up F.

## 25 Oct — after D (from the report)
- C6 carries (two one-liners): `utils/crewLocation.ts` → `getCurrentPositionAsync({accuracy: High, maximumAge: 0})`; the reset screen shows "Too many tries. Wait a few minutes and try again." on a 429 (today "No connection. Try again.").
- Platform (later): record crew logins as sessions so a password reset can sign out other devices (`employee_login` never calls `create_session`); the drawer string for a confirmed no-position sign-in (admin chat, with the two distance strings).

## 1 Nov — after C6 (from the report) and the Terms update
- Next crew round carries: `VideoPlayer.tsx` native `baseUrl`/`origin` → `APP_WEB_URL` (two literals); the embed-error path (web iframe `onError` subscribed; caption "This video can't play in the app." + "Open on YouTube"; Mark as watched stays); the C6 report's "21 cases" → 9 (memory only).
- Rules for every brief from now: no `rm -rf` outside `memory/tmp` and `/tmp`; the report's test counts come from `pytest --collect-only`.
- Follow-up G (Terms gate) rides with C6b. Pending from Josh: the new `terms.md` (check crew clauses vs the facts card and the crew notice; date the gate's line).
- Admin chat: Team page could show each crew member's `terms_version` / `terms_accepted_at`.

## 1 Nov — Josh: follow-up G (Terms gate) not needed yet (no live users)
Parked, prototype (`#s-terms`) and spec kept. Trigger to unpark: before launch, or the first Terms change once crew exist. New starters already record the live Terms version at join, so nothing is needed until then. The new Terms text itself: still worth a read for the crew clauses when convenient; not blocking.

## 1 Nov — Follow-up E pulled forward by Josh (scope detail): prototyped + specified (`c2-followup-e-notes.md`)
Decided by Josh ("ok", 1 Nov): the Scope screen as proposed; the summary shows; planned hours behind an owner switch, off by default; E2 (tick-off + progress + report prefill) after. Order: E next, then C6b (with the C6 carry-overs). Admin chat: the "Show planned hours to crew" switch on Settings › Crew app.

## 7 Nov — catch-up on the shared job (see `crew-status-7nov.md`)
Closed by the 1–7 Nov rounds: crew sessions recorded/revoked (reset signs out other devices); UTC timestamps; notification-link open redirect; crew documents out of the record (blob store); push alerts (C7); doc-expiry nudges; custom document types. Reversed C-series decisions: crew accept the Crew notice only (no Terms tick); off-site sign-out warning shown to crew; self-signup without emergency contact. On hold until the live-tree reconciliation lands: the E and C6b briefs. Follow-up G half-moot (crew do not accept the Terms now).


## Added 8 Nov (after Round E) — small Scope follow-ups for a later crew pass (not C6b)
- **Lightbox caption** on Scope reads "Walls · Kitchen · Walls — Crack above the window" when the builder's photo name already contains the line name. One line in `scope.tsx` `openPhoto`: when `p.name` contains the line name, caption = `p.name` + note.
- **Back label**: `scope.tsx` calls `GET /projects/mine/{id}` only for the job name. Pass the name in the route params from the job page (`?name=`) and drop the second call.
- **Areas with no kept line** (only a note or photos, or only an unchosen optional line) are not shown on Scope (Round E silence 3). Leave unless it bites.
- **Crew 403 on a crew-visible attachment's PDF** (`test_r46_attachments::test_crew_switch_signed_link_rename_delete`, pre-existing before E): check the signed-link route for crew; if real, a one-fix round with the blob-route item.


## Added 10 Nov (after Round C6b) — the next crew fix round
- `backend/tests/test_crew_signup_audit.py::test_09` reads `GET /events` as crew (403 since C6b) and RSVPs an unshared event through the legacy route: read `/events/mine`, expect the named event only, RSVP through `POST /events/{id}/rsvp {going: true}`. Red in the suite until then.
- `tests/c6b_api.py` (repo root) — the agent's helper with TS_ test passwords in plain text; delete.
- `StackHdr` (`app/employee/training/index.tsx`) gains `titleTestID`; `crew-feedback-title` and `crew-events-title` rendered.
- `components/crew/VideoPlayer.tsx` web iframe: `origin` back to `window.location.origin` (native keeps `APP_WEB_URL`).
- Inbox: unread rows sort above read ones, so a read "Reply from …" can sit under older unread event rows (C6b silence 8) — look at it in the Inbox/invite pass.
- Invites (C8 notes, 28 Nov): replace the temporary password in the owner-added email with a set-your-password link, which would retire the "Enter the temporary password from your email" step — parked, keep the password for C8.
- Crew notice text still lists "emergency contact" under What is collected; it is optional on the profile now and gone from the wizard — reword when the notice next changes (version bump; admin side owns the legal pages).
- **Drawn signature on crew contracts (Josh, 28 Nov; candidate Round C9, prototype first).** Facts at main 3ece9f7: the crew sign sheet (`app/employee/contracts.tsx:39–43, :81–87`) is type-your-name only (`signature_type: 'typed'`). The backend already takes a drawn one: `PUT /employee-contracts/{id}/sign` (`routes/contracts.py:547–575`) stores a `data:` image as a private file (`signature_file_id`), with `signed_at`, `signed_ip`, the method, `content_signed`, the template version and an audit line; `test_r22_contracts.py:101` and `test_r78_contracts.py:55` cover drawn. The signed PDF (`_pdf_bytes` :337–361) prints the crew member's name, "Signed (typed in the crew app)", time and IP, and the **owner's** signature image on the countersign side — never the crew member's image. The quote's pad is `SignPad` inside `app/quote/[token].tsx:23–32` (HTML canvas, Draw or Type, PNG 900 × 260), web-only; `react-native-signature-canvas` is installed and unused (native path). The PDF is rendered and stored at countersign, so a change applies to documents countersigned afterwards. Side note for the admin chat: the client's quote signature is saved on the estimate (`signature_data_url`) but nothing in `services/pdf.py` prints it on the quote PDF.
- C8 leftovers (28 Nov): the Operations hours sub vs the hours screen proved only at 0 h 00 m — recheck with real hours on the phone pass; a real SMS send of the join link, a team member without `crew_edit` on the two new routes, and the sign-in failing after the join (the fallback) were not exercised; the crew invite emails and the join link use the server's `APP_PUBLIC_URL` — one look after the next publish.
- Quote copy protection (C9, 28 Nov) is a deterrent: a screenshot or a photo still works and the words still reach the phone. Parked hardening: the crew member's name as a faint watermark across the paper; screenshot blocking in the phone build (a new package); serving the quote as an image instead of text. The job page (scope, addresses, paint names) is deliberately left selectable — Josh to say if the scope should be protected too.
- Sign pad (C9): the native branch (`react-native-signature-canvas`) is built but unverified until the phone-build pass; a stroke begun at the very edge of a real phone screen can trigger the browser's back-swipe.
- C9 verdict leftovers (28 Nov, main e009140): (a) a small drawing prints small — the whole pad is scaled into 180 × 60 on the PDF, so a signature across half the pad is about 20 mm wide; later, crop the picture to the ink in `SignaturePad.tsx` before sending. (b) The contract wording on the crew's own document screen is still selectable and copyable (the quote and the PDF copy are protected, this is not) — one small crew round if Josh wants it. (c) The full backend suite is not green before or after C9 (order-dependent reds; `test_c5::test_13` "Event loop is closed" in mixed runs) — a round of its own some day.

## Open as of 29 Nov 2026 (Josh asked "what else is in the parking lots?"; main e009140; C10 running, C11 held)

Everything above this line is history; most of it is built (push, invites, flagged sign-in, password reset by code, Scope, weather pill, crew sessions). Re-checked closed on main today: `tests/c6b_api.py` gone, `StackHdr` `titleTestID`, the VideoPlayer web `origin`, `test_crew_signup_audit::test_09`. Still open:

**Ready or nearly ready**
1. C11 — phone alerts stay on after Sign out (spec + brief written; held behind C10 and Josh's "send").
2. Contract wording on the crew's own document screen is still copyable (quote and PDF copy are protected) — one small round, Josh to say.
3. Drawn signature prints small — crop the picture to the ink.

**Waiting on a decision from Josh**
4. Protect the job page's scope text from copying too, or leave it so crew can copy an address or a paint name (left selectable on purpose).
5. Quote protection hardening: the crew member's name as a faint watermark; the quote as a picture instead of text; screenshot blocking (phone build only).
6. Scope tick-off: crew tick each quoted line, the owner sees progress, the daily report starts from the ticked lines (E2). Not built.
7. "Must read" welcome sections with a Got it per section. Not built.

**Before launch**
8. One pass on a real phone / the store build: the native signature pad, a real text message of the join link, hours with real numbers, alerts on iPhone and Android.
9. Terms gate for existing crew (follow-up G): prototype and spec kept; needed before launch or at the first Terms change once crew exist.
10. Set-your-password link instead of the temporary password in the owner's invite email.
11. Crew notice still lists "emergency contact" as collected; reword at its next version (admin side owns the legal pages).
12. The full backend test suite has order-dependent failures; a clean-up round.

**Small, not re-checked today**: the Scope lightbox caption and back label (8 Nov); crew 403 on a crew-visible attachment's PDF (8 Nov); Inbox order of read vs unread (10 Nov).

**Admin chat's list** (`admin-chat-handover.md`, 26 items): among them the admin halves of invites (Send, Approve), the unauthenticated blob route and crew signature rows, the client's quote signature not printed on the quote PDF, the lower-case month on the contract PDF.

**The app's own `memory/PARKING_LOT.md` on GitHub**: PL-1 tester feedback link (18 Sept) and one test entry; nothing else.

### Josh's answers, 29 Nov (on the open list above)
- 2 and 3 (contract wording copyable; small drawn signature): **add** → now parts B and C of Round C11 (`c11-alerts-stay-on-notes.md` v2).
- 4 (job page scope text): **"let them"** — stays copyable. Closed.
- 5 (watermark, quote as a picture, screenshot blocking): **"no need"**. Closed.
- 6 (scope tick-off, owner sees progress, daily report starts from the ticks): **yes** → its own round, prototype first.
- 7 ("must read" welcome sections with a Got it each): **yes** → its own round, prototype first.
- Order from here: C10 (running) → C11 (held for "send") → must-read (smaller) → tick-off (larger; both have an admin half for the admin chat).

### After Round C12 (29 Nov, main 0443cab)
- Built and accepted: the crew demo; alerts stay on after Sign out; contract wording copy-protected; drawn signature at full size; must reads (crew side).
- Must reads waits on the owner's page (admin chat, `admin-note-must-reads-owner-side.md`).
- Small leftovers: Got it filled vs outlined (Josh to say); the tag after a "changed" refusal; "the team" in the push words; a real-phone pass for the demo, the pad and a push.
- Next: scope tick-off (prototype first).

### After Round C13 (29 Nov, main 96da567)
- Built and accepted: scope tick-off (crew side) — ticks, counts, the bar, the daily report from today's ticks.
- Waits on the admin chat: the owner's view of progress and the "all ticked" alert (handover 28); ids on added-work lines.
- Still open from the list of 29 Nov: a real-phone pass (now also the demo, must reads and ticks); the Terms gate before launch; a set-your-password link in the invite email; the crew notice's "emergency contact" line; the order-dependent test failures; Got it filled vs outlined.

### After Round C14 was sent (30 Nov, main 59944df)
- Sent, not yet built or read: the job page's spacing (three files, no backend).
- Open for Josh: when a job is named after its address, the line under the name repeats that address after the client's name — show the client's name alone there? Not built.
- **New, from the admin chat's plan (waiting for Josh's Option A or B there):** closing `GET /api/blobs/{id}` for crew documents and signatures means the crew app's browser "View" on a crew document has to fetch the file with the sign-in token instead of opening the bare link; under Option B (profile photos closed too) every crew photo on screen needs the same. That part is the crew chat's. Not specced: it depends on which option he picks and on the admin round's route shape being on GitHub first.

### After Round C14 (30 Nov, main d8ff0f1)
- Built and accepted: the job page's spacing (three files, spacing only).
- If Josh still finds it tight on his phone, one number each: the gap from the buttons to "Dates & crew"; the gap from the progress bar to the first area; one-line rows of the work (raise the 56 px minimum); Added work rows.
- Still open for Josh: drop the repeated address under a job named after its address; Option A or B on the admin chat's file-closing plan (then the crew's "View" change).

### 1 Dec (main a2e99d2)
- **Closed by the admin chat:** the crew's browser "View" on a crew document now fetches with the sign-in (`utils/crewFiles.ts`, their "Crew documents gate" round). Nothing left for the crew chat there unless Josh picks Option B (profile photos closed too).
- **In hand:** Round C15 — a sign-in or sign-out reminder opens the Dashboard with the time clock open (was My hours). Prototyped, spec being second-read, held for "send".

### After Round C15 (4 Dec, main 092a700)
- Built and accepted: a sign-in or sign-out reminder opens the Dashboard with the time clock open (was My hours).
- To do on a real phone once it is published: tap a real "Time to sign in" alert and see the time clock open.
- Josh's to reverse if he wants: the panel opening by itself ("dashboard only"); the panel staying shut when the crew member had to sign in to the app first.
- Still open from before: the repeated address under a job named after its address; the three gaps on the job page that C14 left as they were.

### 4 Dec — Josh's answers on the open list
- Drop the repeated address under the job name: **yes** → next small round (rule: leave the address out of the line under the name when the name already contains its street part).
- Emergency contact: **"remove"** — waiting on one answer: the words in the crew notice only, or the Profile box too (the notice file is the admin side's; the Profile box is the crew's).
- Set-your-password link: read as **wanted**; to confirm; its own round (it has an admin half: the owner's Add employee window asks for a temporary password).
- Terms gate, Got it look, the three job-page gaps: explained to him 4 Dec; no decision yet.

### 4 Dec — decisions taken
- **Closed:** the set-your-password link (Josh: "no need").
- **Round C16 (prepared, held for "send"):** Got it as an outline; the repeated address; the three job-page gaps; the Profile's Emergency contact box.
- **Round C17 (being specified):** the crew-notice gate — crew who agreed to an older notice see it once and tick again.
- **For the admin chat (note written):** the notice's words, the owner's Emergency contact boxes, the server field and stored values — `admin-note-emergency-contact.md`.

### After Round C16 (4 Dec, main 3bb3f49)
- Built and accepted: Got it as an outline; the repeated address gone (job page, Jobs list, Dashboard card, picker, daily report); the three job-page gaps; the Profile's Emergency contact box.
- Next, ready and held for "send": Round C17 — the crew-notice gate (no upload).
- With the admin chat: the notice's wording and version, the owner's Emergency contact boxes, stored values.
- Still open: a real-phone pass; ticks on added work.

### 5 Dec — idea from Josh: the daily report and the tick-off as one thing
- Today they are two places: tick on the job page, then the report starts as text from that day's ticks.
- A (recommended): tick the job's quoted lines inside the daily report (the same shared tick), plus a free line for extra work.
- B: part-done per task across days. C: the owner's report shows the day's ticked tasks (admin chat). D: "Tomorrow" picked from the lines still open.
- Waiting on Josh: which one to mock up. Order suggested: send C17 first, then prototype this.

### 21 Dec — the job page is being reworked (Josh)
- Change 1: take part 6 away (the areas with their tasks and ticks). Mocked up as a picture only.
- Open: where the ticks go (into the daily report — option A of 5 Dec — or gone); what happens to a task's note and reference photos; whether the bar in part 5 stays.
- C17 (the crew-notice gate) still unsent, held for "send".

### 21 Dec — Round C18 sent (the task list off the crew's job page)
- Sent 21 Dec 05:58 UTC; verdict only after `memory/reports/roundC18-report.md` is on main (Josh's Save to GitHub, then "check").
- Raise with the verdict picture: a job with added work but no scope summary shows "THE WORK · n areas · m lines" directly above "ADDED WORK" (two labels in a row). Fix would be moving "Open the quote" above Added work — a look change Josh has not seen.
- Told Josh: the owner's notes that are not on the quote, each task's paint and the per-area/task planned hours are no longer shown to the crew; reference photos stay (job page → Photos). If he wants the notes back: show them in the quote view (own round).
- Prototype: take the demo's second page out before the next shell upload (the live build loses it in C18).
- 5 Dec idea (ticks inside the daily report) is closed: Josh dropped the task process.
- C17 (the crew-notice gate) still unsent, held for "send".

### 21 Dec — Round C18 ACCEPTED (main 1cc531f)
- Put to Josh with the verdict: the two-labels-in-a-row look (added work, no summary) — fix = "Open the quote" above Added work. Waiting on his word.
- Still open from C18: the owner's not-on-quote notes, per-task paint and per-area/task planned hours are no longer shown to the crew (reference photos are — job page → Photos, confirmed in the build picture). The demo sheet has spare room under its one page. Real-phone pass still not done.
- Prototype: take the demo's second page out before the next shell upload.
- C17 (the crew-notice gate) still unsent, held for "send".

### 21 Dec — Round C19 mock-up shown (calendar tab, moves, What's new) — nothing sent
- To ask Josh: does a day off need his OK first? Mock-up = saved straight away, the owner sees it on his calendar and is alerted.
- For the spec: new crew routes for my own days off (list / add / remove; same `employees.leave[]` list, a new type for "day off" so the owner reads "Day off", not "Other leave"; only rows the crew member added can be removed, only today or later); one alert to the owner; past events for the calendar's earlier months (`/events/mine` is upcoming only); old links `/employee/team-events` and `/employee/jobs` keep working; job page Back label; the owner's Team events switch hides events and birthdays on the calendar; the What's new key must change (v2) so everyone sees it once; a crew member who never saw the time-clock page still needs it (append it for them).
- For the admin chat: the leave label on his calendar ("Other Leave" → "Day off"); his app has no screen to add leave.
- Look item from C18 still open (two labels in a row when there is added work but no summary).
- C17 (the crew-notice gate) still unsent, held for "send".

### 21 Dec 23:16 UTC — C19 mock-up, for the spec
- **Hours need server work:** `employees.leave[]` holds dates only (type, from, to, note). A few hours needs a start and end time and a name for Other; the owner's calendar draws leave as whole-day bars, his Dashboard counts a person as away for the whole day (`dashboard_home.py:324`) — a two-hour appointment must not read as "away today". That side is the admin chat's: write him a note when the round goes.
- The project wording also covers live strings the mock-up does not draw: the server's alerts to crew (sign-in and sign-out reminders, "Open the job for the details.", new-project alerts) and the invite mail. List them all in the spec before sending. Routes, ids and test ids keep their names.
- "How I'm going" → "My performance" ("Ratings from your employer") — my suggestion; Josh has not objected or confirmed.
- Still to ask: does time off need his OK first (mock-up: no).

### 21 Dec 23:42 UTC — C19 prepared, waiting for "send"
- Owner alerts are web push only: no list inside the owner's app, so someone with alerts off sees time off only on the calendar. The admin chat adds the switch row (admin note).
- C17 (crew-notice gate) names the C16 prototype by md5; once C19's upload replaces it, rebuild the C17 brief before sending.
- No alert when a crew member removes their time off (not asked for). Editing a time-off entry = remove and add.

### 22 Dec 07:31 UTC — C19 accepted (main aa477b4)
- C20 (calendar tidy) prepared, waits for "send". C17 (crew-notice gate) still held; its brief must be rebuilt first (C19 replaced the prototype it names).
- Real-phone pass still not done: the date and time pickers on an iPhone, and a real time-off alert on the owner's phone, are the two to try first.

### 22 Dec 07:43 UTC — nothing crew-side is waiting to be sent
- Running or queued: C20 (calendar tidy), C21 (crew-notice gate + heading).
- After C21 is live, the admin chat can change the crew notice's words and version: drop "emergency contact", add time off, "job" → "project". That change is what makes the new screen appear.
- On the first deploy, any crew member who joined before the app stored a notice version sees the screen once even though the words have not changed.
- Next shell upload carries the quote-row order.

### 22 Dec 09:09 UTC — after C20 and C21
- C22 (crew notice wording) drafted, waiting for Josh. If it goes in before the next deploy, crew are asked to tick once, not twice.
- For the admin chat: the Privacy Policy (`backend/content/legal/privacy.md:20`) still lists crew emergency contact; `admin-note-crew-time-off.md` is saved in the app's repo (`memory/specs/admin/`), not built.
- Real-phone pass still to do: date and time pickers on iPhone, real alerts, opening the notice in the phone build.

### 28 Dec 01:50 UTC — Crew app as a real phone app (Josh asked; nothing started)
- Today: installable from the browser (`crew.webmanifest`, "PTHQ Crew", own icon, full screen, web push).
- Test on main 1ed024a: the whole code bundles for iOS and Android (`expo export`, both exit 0). That proves it compiles, not that it runs on a phone.
- Gaps for a store app: alerts are web push only (no `expo-notifications`); the calendar's date and time boxes fall back to typing (`NewEventSheet.tsx:33–42`); admin and crew are one app; `app.json` still says "For Painters", scheme `jscrew`, black splash, "job" in the location text, no camera text; no `eas.json`; no in-app account deletion for crew (Apple 5.1.1(v), they can sign up in the app).
- Accounts: Apple US$99 a year, Google US$25 once; a company account on either needs a D-U-N-S number (free, can take up to 30 days) and, for Apple, a legal entity.
- Suggested order: launch on the home-screen version, real-phone pass, then the store app.
- Test tear-down leaves stored crew pictures behind (C22 report): `backend/tests/seed.py`.

### 28 Dec 01:56 UTC — real phones, and the old Android app
- Test list: `crew-real-phone-test.md`, waiting for Josh's results.
- Josh is a sole trader and has a Google Play account with an older app still listed. The current code's Android package is `com.sanopaint.crew` (versionCode 1). It can replace the old listing only if the package is the same, the signing key is available (or Play App Signing is on, then the upload key can be reset), and versionCode is higher than the old one. Waiting for the package name from Josh.
- Apple: a sole trader joins as an individual, no D-U-N-S; the App Store then shows the person's legal name as seller. Corrects the earlier advice to apply for a D-U-N-S number.
- Small: Me > Phone alerts still says "(see Today)"; the page is now called Dashboard.
- Production: erasing the emergency contacts already stored still waits for Josh's word (PRD, `backend/scripts/erase_emergency_contacts.py`; admin chat).

## Decisions, 2 Jan 2027
- **Crew deleting their own account: not wanted.** Only the owner can. Closed.
- **Store app (Play Store): not now.** The package name of the old listing is no longer being waited for.
- **For the admin side, as a note sent with Round C25:** the Privacy Policy still says crew emergency contacts are collected; the owner's side of crew time off is not built; stored emergency contacts stay until Josh says "erase".
- **Small, for the next crew round (from C25's check):** the start alert must show the new date also when the project's name is long; a crew member taken off a project while its page is open should lose the page, not only see "This project is not on your list."
