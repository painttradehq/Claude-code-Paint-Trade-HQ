# Two-way calendar round + "Private" note label — SENT 1 Jan 2027 ~21:36 UTC on Josh's "send"

Parking lot 22. Preview `calendar-two-way-preview.html` (Calendar setup / Quote builder notes, each New / Today). Josh's answers (1 Jan):
- write into his **main calendar** (with a "Write into" choice for other businesses);
- send **Events, Jobs, Reminders, Quote follow-ups**;
- a **job** changed in Google/Outlook is **put back** (app only); **events both ways**;
- **Google and Outlook** now; Apple stays read-only.

Also Josh's word on the builder label: remove "ON THE QUOTE" and show "PRIVATE" only on a note the client does not see.

Two choices of mine, told to Josh:
- reminders and quote follow-ups work like jobs (changed only in the app);
- an event **added** in Google itself is not turned into an app event. It keeps showing as a grey chip, as today; otherwise every personal appointment in the main calendar would become a Paint Trade HQ event.

Files `calendar-two-way-round/` (2 front-end files + `SHA256.txt`), base GitHub `main` `70827e8`. Made by `prototype-tools/estimates-list/make_calsync.py --final`. Checked in the preview (`cscheck.js`, 1440 and 390).

**Josh's own steps (not for Emergent):** see the end of this file.

---

## The message for Emergent

# Two-way calendar: Paint Trade HQ copied into the connected Google or Outlook calendar, and kept up to date — plus "Private" on builder notes

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

From the admin chat, on Josh's word. He went through a preview drawn from the app's own Calendar setup panel and quote builder at **GitHub `main` `70827e8`**, and chose this.

- **Nothing under `app/employee/*` or `components/crew/*`.**
- **No backfill.**
- **Never git stash.**
- **Sync is off until a business switches it on.** This round switches nobody on, and nothing is written to anyone's Google or Outlook by the release itself.
- **Nothing in tests reaches Google or Microsoft.** Use an in-process fake of the calendar calls, as `tests/fake_cloud.py` does for Drive.
- **Don't change the Google Cloud or Microsoft app settings.** Josh does those himself.

## What Josh wants

Today the calendar connections only read. Google has `calendar.readonly`, Outlook has `Calendars.Read`, and Apple reads through iCloud. Their events show in the app as grey chips, and nothing goes back.

Now a connected **Google** or **Outlook** account can also take a copy of Paint Trade HQ's calendar:
- The copy goes into the account's **main calendar** by default. A business can pick another calendar it may write to.
- **What goes out:** **events**, **jobs** (start to finish), **reminders** and **quote follow-ups**. Each one can be ticked off.
- **Events sync both ways:** a change or delete made in Google/Outlook to a copied event comes back to the app.
- **Jobs, reminders and follow-ups are changed only in the app.** A change or delete made to their copy in Google/Outlook is put back.
- **An event someone adds in Google/Outlook itself is not made into an app event.** It keeps showing as a grey chip, as today.
- **Apple stays read-only.**

## Part A — backend

**A1. Permission**
- **Google:** in `routes/google_calendar.py`, `SCOPES` adds `https://www.googleapis.com/auth/calendar.events`. Keep `calendar.readonly`, `openid` and `email`.
  - The callback stores the granted scopes from the token response's `scope` (`granted_scopes`).
  - `can_write` is true when they include `calendar.events`.
  - A connection made before this round has no `granted_scopes`, so `can_write` is false until the business reconnects.
  - A reconnect keeps `overlay_enabled` and the sync settings.
- **Outlook:** in `routes/outlook_calendar.py`, `SCOPES` changes `Calendars.Read` to `Calendars.ReadWrite`. Store the granted scopes the same way; `can_write` is true when they include `Calendars.ReadWrite`. A token refresh keeps them.
- **If the provider refuses** the wider permission (for example, it isn't on Google's consent screen yet), the existing connect-reason path shows why. Nothing else changes.

**A2. Status and settings** (both providers)
- **`GET …/status`** adds:
  - `can_write`;
  - `sync: {on, calendar_id, items: {events, jobs, reminders, followups}, last_sync_at, error}`. Defaults: off, the main calendar, all four items on.
  - When `can_write` is true, `calendars: [{id, name, primary}]`: the calendars the account may write to. For Google, `calendarList` with `minAccessRole=writer`. For Microsoft, `/me/calendars` with `canEdit`, where `primary` means `isDefaultCalendar`.
- **`POST …/sync`** takes `{on?, calendar_id?, items?}`, saves to the business's own connection, and returns `sync`.
  - If `can_write` is false, answer 400 "Reconnect to let Paint Trade HQ add to this calendar".
  - `calendar_id` must be one of `calendars`; otherwise answer 400.
  - **Switched on:** start a sync run now, in the background.
  - **Switched off:** delete every copy the app made (from the twin list, A4) and clear the list.
  - **Calendar changed:** delete the copies from the old calendar, then write into the new one.
  - **An item unticked:** delete that kind's copies.
- **Disconnect:** when sync is on, delete the copies first (best effort), then disconnect as today. The twin list is cleared.

**A3. What goes out**
- Exactly what the app's own calendar shows, taken from `routes/calendar_feed.py` `entries_for_range`: the same items, titles, dates and times.
  - **Events** (`kind` event): title, date and time or all-day, end, location, description. A repeating event goes out as one repeating event (a recurrence rule from `recurrence` / `recurrence_until`). A change to one date of it in Google isn't brought back; the app has no single-date exceptions.
  - **Jobs:** all-day, from the feed's start to its end, titled with `job_title`.
  - **Reminders:** at `remind_at`, 15 minutes long.
  - **Quote follow-ups:** the feed's open follow-ups. One marked done is taken out.
- **Window:** from 30 days ago to 12 months ahead. Items outside it aren't copied; copies already out there are left alone.
- **Each copy:**
  - carries nothing beyond what the app's calendar chip shows, plus one line "Open in Paint Trade HQ" with the item's link (`APP_PUBLIC_URL`). **No phone numbers, emails or money.**
  - **invites nobody:** no attendees. On Google, always use `sendUpdates=none`.
  - **carries a marker.** On Google: `extendedProperties.private` `{pthq: "1", pthq_kind, pthq_id}`. On Microsoft: a single-value extended property holding the same.

**A4. The twin list**
- A new collection, `calendar_sync_links`: `{owner_admin_id, provider, calendar_id, kind, item_id, remote_id, hash (of what went out), remote_updated, synced_at}`.
- Unique on `(owner_admin_id, provider, kind, item_id)`.
- Every read carries the business filter.

**A5. The sync run** — `services/calendar_sync.py`, for each business with sync on, for each provider.

1. **Bring back changes since the last run.**
   - Google: `events.list` with the `syncToken` on that calendar. Use a full windowed read on the first run, or after a 410.
   - Microsoft: calendar view delta.
   - Only events carrying the marker are looked at.
   - **A copied event changed there:** the app event takes the new title, date, time, end, location and description, **through the same code `PUT /events/{id}` uses**.
   - **A copied event deleted there:** the app event is deleted the way `DELETE /events/{id}` deletes it.
   - **A job, reminder or follow-up changed or deleted there:** put back from the app (rewritten or made again).
   - **An event changed on both sides since the last run:** the last change wins (the provider's `updated` against the app event's updated time). For jobs, reminders and follow-ups the app always wins.
2. **Send out the app's changes.** For every item that should go out, compare its hash with its twin, then create, update or delete the copy. An app item that's gone has its copy deleted.
3. **Save** `sync_token`, `last_sync_at` and `error`. Write errors in words: "Google refused — reconnect Google" for a 401 or `invalid_grant`, "Couldn't reach Google — trying again" for a 5xx, and the same for Microsoft. **A failure never changes app data.**

**When it runs:**
- A background worker every 2 minutes for businesses with sync on. Lock per business so two runs never overlap, as the storage-layout worker does.
- A nudge after the app's own writes to events, reminders, follow-ups and job dates, so a change reaches Google within seconds. Debounce it to one run per business.
- The worker also picks up writes made by Lucy, the connector and anything else.
- Keep each run within the providers' limits. Leave the rest for the next run.
- **Off switch:** `CALENDAR_SYNC_OFF=1` stops the worker and the nudges.

**A6. No doubles in the app.** The Google and Outlook reads behind the grey chips (`fetch_events_between` in both files) skip events carrying the marker. Call `calendar_feed.forget_external` after a run that changed anything.

**A7. Connector and Lucy.** Nothing new. Their writes to events, reminders and follow-ups reach the calendar through the worker.

## Part B — the two front-end files Josh is uploading to this chat

Josh is adding three files to this chat: the two app files below and `SHA256.txt`. `calendar-two-way-preview.html`, which he has already added, is the look (New / Today). It is one step older than the files: the files say Events sync "both ways — change or delete in either place" (no "add"), and add one line, "Events you add in Google itself keep showing here as grey chips, as they do now." **Follow the files.**

**If the two app files aren't in this chat when you reach this part, stop and say so.** Don't rebuild them from this brief.

| File uploaded | Goes to | Today's sha256 (must match before you copy) | sha256 after |
|---|---|---|---|
| `CalendarSettings.tsx` | `frontend/components/calendar/CalendarSettings.tsx` | `2cbd28d3913976849c8ee5538b20f5b84af0aabd49e94e1398a6f91d17d23cb3` | `1d24f9b70715adea01adb0d6f827f4a810d1a22513431f6843b9268f994a5f11` |
| `Builder.tsx` | `frontend/components/estimate/v2/Builder.tsx` | `7d8f31dd0d30fc27ab4cf3dcafb72845e027ee1075eeea6aa40829fe89a4e075` | `d7b41c794c16fe38d1a7dab2fcc2f331bb5fb0fdb6074f482ab10a84a719d317` |

1. **Check before copying.** If either file in `/app` differs from "today", stop, copy nothing, and say which.
2. **Copy, then check.** Copy both files and check the "after" sums. `tsc` must be clean.

**What the files do**
- **`CalendarSettings.tsx`:**
  - Under Google and under Outlook, a new `SyncBlock` (`cs-google-sync` / `cs-outlook-sync`).
  - When `can_write` is false, it shows a line and **Reconnect Google / Reconnect Microsoft** (`cs-…-reconnect`). This is the same sign-in as Connect.
  - When `can_write` is true, it shows the switch **"Add Paint Trade HQ to my … calendar"** (`cs-…-sync-on`). When it's on, the block also shows:
    - **Write into** (`cs-…-calendar`), listing `calendars`, with the main one first;
    - the four ticks (`cs-…-item-events`, `-jobs`, `-reminders`, `-followups`);
    - the status line (`cs-…-sync-status`): "Up to date · last copied …" or `sync.error`.
  - Every change calls `POST /integrations/{google-calendar|outlook-calendar}/sync` and reloads the status.
  - The Disconnect confirm says the copies are taken out when sync is on.
  - The phone-link row warns against doubles when sync is on (`cs-feed-twice`).
  - The wording drops "read-only, nothing is written back".
- **`Builder.tsx`:**
  - A line note the client doesn't see shows **PRIVATE** (`line-note-private-{id}`); a note on the quote shows nothing.
  - A room note works the same way (`area-note-private-{id}`).
  - `line-note-onquote-{id}` and the "on quote" tag are gone.
  - Nothing else in the builder changes.

## Checks

**New tests, `test_calendar_sync.py`:** dry-run server, TS_ rows only, the fake calendar calls, nothing reaching Google or Microsoft.

*Permission and settings*
- A connection with no granted scope has `can_write` false. One with the scope has `can_write` true and lists its writable calendars.
- `POST …/sync` without write permission gets 400. A calendar that isn't on the list gets 400.

*Copies going out*
- With sync on, a TS_ event, job, reminder and follow-up appear in the fake calendar.
- Each copy carries the marker and the app calendar's title, with no attendees and no phone, email or money.
- Edits and deletes in the app reach the copies.

*Changes coming back*
- A copied event changed or deleted on the fake side changes or deletes the app event.
- A job, reminder or follow-up changed or deleted there is put back.
- For an event changed on both sides, the last change wins.

*Removing copies*
- Unticking an item, changing the calendar, switching off and disconnecting each remove or move the copies, and the twin list matches.

*Safety*
- The app's grey chips never show a copy.
- A second TS_ business sees nothing of the first's, and its copies are never touched.
- A 401 gives the error text and leaves app data unchanged.
- With `CALENDAR_SYNC_OFF=1`, no calls are made.

**Also run** the calendar feed, Google and Outlook calendar, events, reminders, follow-ups and connector files you used before, and give the counts.

**Screen checks at 1440 and 390, on TS_ data.** Restart the front end first.
- Calendar setup with a TS_ connection: read-only shows Reconnect; with write permission, the switch, Write into, the four ticks and the status line.
- The builder: PRIVATE on an unticked line note and on a room note, and nothing on a ticked one.
- No sideways scroll.

Remove every row you seeded.

## What's New

**No card.** Josh said "leave the whats new out for now". Don't write to the What's New draft.

## Rules

- **Screens:** panels open on the right; no notices or banners (toasts are fine).
- **Nothing from your suggestion list.** Nothing outside this brief.
- **No key, password or admin id** in any reply.
- **Commit:** only the files this round touches, the tests, and the report: `memory/reports/calendar-two-way-report.md`.
- **Save to GitHub and Publish are Josh's clicks.**

---

## Josh's own steps (outside the app, in his own accounts)

**Google** (Google Cloud console, the project that holds the Google sign-in for Paint Trade HQ):
1. Go to **Google Auth Platform → Data access → Add or remove scopes**.
2. Add `…/auth/calendar.events` and **Save**.
3. Submit the app for Google's review of that permission. It's a "sensitive" permission; Google asks for the privacy policy link, a short video showing the calendar feature, and a reason.

Josh's own account works as soon as the permission is added. Other businesses see Google's "unverified app" screen until the review passes.

**Microsoft** (Microsoft Entra admin centre → App registrations → the Paint Trade HQ app):
1. **API permissions → Add a permission → Microsoft Graph → Delegated permissions → Calendars.ReadWrite → Add.**
2. **Authentication → Web → Redirect URIs → add** `https://painttradehq.co/api/integrations/outlook-calendar/callback` → **Save**.
