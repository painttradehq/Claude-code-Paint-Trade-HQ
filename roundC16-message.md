Round C16 — Four small fixes on the crew app: Got it on Must reads becomes an outline button; the line under a job's name stops repeating the address; the job page gets more room in three places; the crew's Profile loses its Emergency contact box. Save this message as `memory/specs/crew/c16-round-message.md` and the spec below (from "# C16 —" to the end) as `memory/specs/crew/c16-small-fixes-notes.md`. The prototype is the `C16-prototype-UPLOAD-THIS.html` Josh uploads (272,152 bytes, md5 1561b67770a87e7cfa9ab0292cdaf139): save it over `memory/specs/crew/c1-crew-shell.html`. If it is not here, or its size or md5 differ, save this message and the spec and wait for it.

This is a crew round on Josh's word. It does not start, continue or change any admin-chat round. If an admin-chat round is in progress, or you are waiting for its brief, finish that first; this round is separate and starts after it.

Rules for this round:
1. Touch only: `frontend/components/crew/MustReads.tsx` (the Got it button's look), `frontend/app/employee/(tabs)/_layout.tsx` (`jobSub` only), `frontend/app/employee/project/[id].tsx` (one number), `frontend/components/crew/ScopeBody.tsx` (three numbers), `frontend/app/employee/profile.tsx` (the Emergency contact box goes), `frontend/app/employee/daily-report/new.tsx` (one line: the job row uses `jobSub`); plus this round's own saved brief, spec and prototype under `memory/specs/crew/`, its report, its pictures and its PRD note. Nothing under `app/admin/*` or `components/settings/*`; the backend, `strike-system.tsx`, `onboarding.tsx`, `must-reads.tsx`, `(tabs)/dashboard.tsx`, `(tabs)/jobs.tsx`, `components/crew/JobPicker.tsx`, `components/crew/ReportForm.tsx`, `components/crew/AppDemo.tsx` and `backend/content/legal/*` untouched. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. The numbers and the rule in §3 are what to build; the prototype shows the look (its own CSS numbers differ slightly). No words change apart from the one box going. No notices, no banners, no pop-ups. The crew app has no AI of any kind. Where the prototype and the spec differ, the spec wins.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend; set the demo's key (`pthq_crew_demo_v1:{crew id}` = `1`) before signing in: §4 items 1–8.
4. No `pytest` run of any kind (nothing in the backend changes; a bare `pytest` seeds against the preview backend — PRD, 28 Nov).
5. `TS_` rows only, deleted at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`.
6. Create the What's new entry as a **Draft** card in the current draft (text in §5). Never publish.
7. The pictures the owner must see go under `memory/reports/roundC16/` and are committed (§4 item 7).
8. Report at the end, starting with the words **"Round C16 done"**, as `memory/reports/roundC16-report.md`: each verify item (§4) as agent-tested or Unverified at both sizes; the changed files; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c16-small-fixes-notes.md`):

# C16 — Four small fixes on the crew app (spec v1.1, 4 Dec 2026)

Josh, 4 Dec: Got it "option b" (the outline); the repeated address under the job name "yes"; the three gaps on the job page "fix it"; the Emergency contact box "yes remove the box and i will remove it from the admin side too". Prototype `c1-crew-shell.html` (272,152 bytes, md5 1561b67770a87e7cfa9ab0292cdaf139) at 390 × 844, then 360 × 800: `?screen=job&id=j1&long=1` (a job named after its address), `?screen=job&id=j1`, `?screen=report-new&project=j1&long=1`, `?screen=must&must=2`, `?screen=profile`. Live facts read from `main` at 3ffc723 and checked by a second reader.

## 1. What this round builds

1. **Must reads:** the Got it button is an outline (white, a thin line, dark words) instead of solid purple.
2. **The line under a job's name** leaves the address out when the name already holds it. Today it only does so when the two are exactly the same.
3. **The job page** gets more room in the three places Round C14 left as they were.
4. **The crew's Profile** no longer has an Emergency contact box.

No words change apart from that one box going. No backend change.

## 2. Live facts (main at 3ffc723)

- `frontend/components/crew/MustReads.tsx:33–34` — the not-yet-read Got it: a `Pressable` with a plain object style (`backgroundColor: t.colors.accent`, `opacity: busy ? 0.6 : 1`), its `Text` `color: '#fff'`. `MustCard` is the only place it is drawn; it serves the Must reads screen (`app/employee/must-reads.tsx:39`) and the joining wizard (`onboarding.tsx:230`).
- `frontend/app/employee/(tabs)/_layout.tsx:203–208` — `jobSub` leaves the client or the address out only when it **equals** the job's name. Its callers: `project/[id].tsx:72` (the job page), `(tabs)/jobs.tsx:35`, `(tabs)/dashboard.tsx:118` (today's job card), `components/crew/JobPicker.tsx:23` (the picker on the time clock and on the daily report).
- **A fifth place builds the same line by hand:** `frontend/app/employee/daily-report/new.tsx:18` — `projectSub: [j.client_name, j.address].filter(Boolean).join(' · ')`, drawn by `components/crew/ReportForm.tsx:88` (`crew-report-job`). That file already imports from `(tabs)/_layout` (`:9`).
- `frontend/app/employee/project/[id].tsx:63` — the header block `paddingBottom: 16`; the body adds `paddingTop: 4` (`ui.body`); `:86` — the first section label `marginTop: 14`. So 34 px from the header block to the first label today.
- `frontend/components/crew/ScopeBody.tsx:77` — the progress bar's block `paddingBottom: 0` (drawn only when the quote can be ticked); `:91` — each area's header `marginTop: 24`; `:106` — the tick `minHeight: 56`; `:112` — the line `minHeight: 56, paddingVertical: 14` (the same `Pressable` draws rows with and without a tick).
- `frontend/app/employee/profile.tsx` — `emergency` in the form state (`:29`), filled from `emergency_contact` (`:43`), sent as `emergency_contact` on Save (`:56`), the field itself (`:86`, test id `crew-profile-emergency`). Nothing else uses it. `PUT /employees/{id}` takes an all-optional body, so leaving the field out leaves the stored value untouched.

## 3. The change

**`components/crew/MustReads.tsx`** — the not-yet-read button only. Its `style` becomes a function (as `SmallBtn` at `(tabs)/_layout.tsx:224`):
`style={({ pressed }) => [{ height: 40, paddingHorizontal: 18, borderRadius: 10, backgroundColor: t.colors.surface, borderWidth: 1, borderColor: t.colors.borderStrong, alignItems: 'center', justifyContent: 'center', opacity: busy ? 0.6 : 1 }, pressed && { backgroundColor: t.colors.surfaceSunken }]}`; its words `color: t.colors.textPrimary`. The green "✓ Got it" after a tap is unchanged. No other Got it is touched (Coaching's, and the demo's last button, stay as they are).

**`(tabs)/_layout.tsx` — `jobSub`:** the address is also left out when **it starts with a street number and the job's name contains its first three words** — compared on the letters a–z and digits only, capitals ignored, whole words. The client rule is unchanged.

```ts
const words = (s?: string | null) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export const jobSub = (j: Pick<CrewJob, 'name' | 'client_name' | 'address'>) => {
  const parts: string[] = [];
  if (j.client_name && j.client_name !== j.name) parts.push(j.client_name);
  const head = words(j.address).split(' ').slice(0, 3).join(' ');
  const inName = /\d/.test(head.split(' ')[0]) && ` ${words(j.name)} `.includes(` ${head} `);
  if (j.address && j.address !== j.name && !inName) parts.push(j.address);
  return parts.join(' · ');
};
```

| Job name | Address | The line under the name |
|---|---|---|
| 12 Harbourside Promenade, Docklands | 12 Harbourside Promenade, Docklands VIC 3008 | the client alone |
| 12 Harbourside Promenade — whole house repaint | 12 Harbourside Promenade, Docklands VIC 3008 | the client alone |
| 12A Smith St – fence | 12a Smith St, Kew | the client alone |
| Wattle St repaint | 14 Wattle St, Brunswick | client · address (the name has no "14") |
| 114 High St shopfront | 14 High St, Kew | client · address ("14" is not the whole word "114") |
| Carlton Primary School — hall repaint | Carlton Primary School, 150 Drummond St | client · address (the address does not start with a number) |

Directions still opens the full address.

**`app/employee/daily-report/new.tsx`** — `:18`: `projectSub: jobSub(j)` (add `jobSub` to the import at `:9`), so the daily report's job row follows the same rule.

**`project/[id].tsx`** — `:86`, the first section label: `marginTop: 14 → 24` (34 → 44 px from the header block).

**`components/crew/ScopeBody.tsx`** — `:77`, the progress bar's block: `paddingBottom: 0 → 8` (it adds 8 px under "x of y done", before the "What was quoted" card when there is one, else before the first area). `:106` the tick and `:112` the line: `minHeight: 56 → 64` on both — an unticked row with one line of words goes from 56 to 64 px, with or without a tick column; a row with a second line is already taller and does not change.

**`app/employee/profile.tsx`** — remove the Emergency contact field (`:86`), `emergency` from the form state (`:29`, `:43`) and `emergency_contact` from what Save sends (`:56`). A value already stored is left exactly as it is.

Not touched: the backend (the crew self-edit list in `routes/employees.py` still names `emergency_contact`; that, the owner's own Emergency contact boxes and the Crew notice's wording are the admin chat's), `app/admin/*`, `components/settings/*`, `strike-system.tsx`, `onboarding.tsx`, `must-reads.tsx`, `(tabs)/dashboard.tsx`, `(tabs)/jobs.tsx`, `components/crew/JobPicker.tsx`, `components/crew/ReportForm.tsx`, `components/crew/AppDemo.tsx`.

## 4. Verify (testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run test server, the demo's key set first; the owner's tenant read-only)

Seed: **job A**, in progress with the earliest start, its name beginning with its own street address (for example name "12 TS_ Harbourside Promenade — whole house repaint", address "12 TS_ Harbourside Promenade, Docklands VIC 3008", a TS_ client); **job B**, upcoming, whose name does not hold its address. On job A a quote that can be ticked, with no summary, holding one row with a second line and one row with a single line left unticked. One unread must read. An `emergency_contact` already stored on the TS_ crew member. The crew member signed out of the time clock.

1. Job page: job A's `crew-job-sub` shows the client's name alone; job B's shows client · address. Directions opens the full address on both.
2. The same line for the same job on the Jobs list (`crew-job-row`), the Dashboard's job card (`crew-today-jobcard`, job A), the time clock's picker (`crew-clock-pick`, opened from Sign in) and the daily report's job row (`crew-report-job`, a new report for job A).
3. Job page spacing, read from the styles: the first label's `marginTop` is 24; the progress block's `paddingBottom` is 8; the unticked single-line row and its tick are 64 px tall; the two-line row is as tall as before; a tap on a tick never opens the line.
4. Must reads screen: the unread Got it is white with a 1 px line and dark words (pick it by its words — the same test id is on the green one); a tap turns it to the green "✓ Got it" and posts as before. The joining wizard's step shows the same outline (there a tap is only sent when the wizard finishes).
5. Profile: no Emergency contact box; Save sends no `emergency_contact` (read the request); the value stored before is still on the record after Save; name, date of birth, mobile, address and suburb save as before.
6. Nothing scrolls sideways at either size.
7. Pictures at 390 wide, committed under `memory/reports/roundC16/`: the top of job A's page (name, the line under it, buttons, first label), Must reads with an unread card, the Profile's details.
8. Housekeeping: only the six files of §3 in the code diff; `app/admin/*` untouched; no backend change and no `pytest` run; TS_ rows deleted, 0 left; no `rm -rf` outside `memory/tmp` and `/tmp`; nothing published.

## 5. What's new — Draft (never published)

One card added to the current draft, in the shape of the cards already in it. Title **Small touches for your crew**. Text: "The crew's job page has more room, and a job named after its address no longer shows the address twice. Got it on Must reads is a quieter button. The crew's Profile no longer asks for an emergency contact."

## 6. Decisions (taken 4 Dec; reversible)

1. **The address rule applies wherever that line shows** — the job page, the Jobs list, the Dashboard's card, the picker and the daily report's job row.
2. **A street number and three words** decide it. It will miss some repeats (a name that says "Street" where the address says "St"; an address that starts with "Unit"); those keep showing both, as today. When the name holds only the street, the suburb and postcode no longer show under it; Directions still has them.
3. **A stored emergency contact is left in place**, not erased, and the crew member can no longer change it. The owner's side of it is the admin chat's (Josh: "I will remove it from the admin side too").
4. **Got it is an outline.**

## 7. Test ids

None new. `crew-profile-emergency` goes. Used: `crew-job-sub`, `crew-job-title`, `crew-job-directions`, `crew-job-row`, `crew-today-jobcard`, `crew-clock-pick`, `crew-report-job`, `crew-scope-progress`, `crew-scope-area`, `crew-scope-line`, `crew-scope-tick`, `crew-must-gotit`, `crew-onb-must-gotit`, `crew-profile`, `crew-profile-name`, `crew-profile-save`.
