# Round C19 — verdict: ACCEPTED, nothing blocking (22 Dec 2026)

Read from the live GitHub repo, `main` at **aa477b4** (4046ec0 at send). C19 = `06af155` (server), `6668eb5` (crew app), `8a9ee1d` (tests), `759dfa9` (Training's Back, report, pictures). Two admin rounds landed after it (Stripe payments, the presentation as its own file); of C19's files they touch only `server.py`, for a test-only mount.

## Pass 1 — inventory
- 43 code files, all named in §3, §4 or §5. Nothing under `app/admin/*`, `components/calendar/*`, `components/settings/*`, `backend/content/legal/*`; in `components/project/*` only `ProjectPhotos.tsx`. No package or env change.
- Saved brief md5 f5dea693… and prototype md5 c5afda3f… = what was sent.
- Tests: 11 in the new file plus the named ones, through `run_tests.sh`; the report says 87 passed, 0 failed (its count, not re-run by me). Old expectations changed as listed, two assertions added.

## Pass 2 — every changed line against spec v1.1
**Server — as specified.** The three routes take person and business from the token and match on both; entries built field by field; a birthday never carries an employee id; nobody else's time off; delete only a crew-added row whose last day is today or later. The words and the 409 as listed. The feed: `leave` for whole days and for hours over several days, `time_off` for hours on one day, owner-added rows untouched. Away count and sign-in reminder on `whole_day`. The alert's key, access, words, address and `related_id` as listed, fired after the write. The crew's Profile save now answers with the same cut as the read.
**Crew app — as specified.** Tabs, Projects under Operations, the lit tab goes to its page, Training's Back, the redirect, the event link opened once, Back from a project, the form's rules, the three or four What's new pages with the v1 key read first.

## Pictures seen
Month, week, New event with hours, an event open, Operations, What's new page 2, the owner's calendar at 390 (week) and 1440 (month).

## To tidy (none blocking) → Round C20, prepared, not sent
1. **Two strings still say "job" to the crew:** `project/[id].tsx:151` "No files shared for this job." and `ProjectPhotos.tsx:60` "the job is under way" (the agent scanned only the five tabs, and said so).
2. **An unread or failed calendar says "Nothing on."** on every day: before the first answer arrives, and beside "Couldn't load your calendar."
3. **Tapping the month arrows quickly** can leave an older month's answer on screen: `load` keeps whichever reply arrives last.
4. **On the owner's desktop month the times are cut off** ("TS_ Crew Onboard…"): the name comes first. Times first fixes it without touching the owner's screens.

## Open notes
- Web only; not seen on a real phone, nor a real alert on a real device.
- Unverified by the agent: a rating's Back wording on screen (right in the code); the Team events switch at 360.
- The owner's side: `admin-note-crew-time-off.md` (hours at their time, the drawer, "Other leave" wording, the alert switch).
- What's new draft #47 has the card (60 cards), not published.
