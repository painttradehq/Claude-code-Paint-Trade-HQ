Round C16 — Four small fixes on the crew app: Got it on Must reads becomes an outline button; the line under a job's name stops repeating the address; the job page gets more room in three places; the crew's Profile loses its Emergency contact box. Save this message as `memory/specs/crew/c16-round-message.md` and the spec below (from "# C16 —" to the end) as `memory/specs/crew/c16-small-fixes-notes.md`. The prototype is the `C16-prototype-UPLOAD-THIS.html` Josh uploads (272,094 bytes, md5 82f4b8b0917febcc063566d5dd0a444c): save it over `memory/specs/crew/c1-crew-shell.html`. If it is not here, or its size or md5 differ, save this message and the spec and wait for it.

This is a crew round on Josh's word. It does not start, continue or change any admin-chat round.

Rules for this round:
1. Touch only: `frontend/components/crew/MustReads.tsx` (the Got it button's look), `frontend/app/employee/(tabs)/_layout.tsx` (`jobSub` only), `frontend/app/employee/project/[id].tsx` (one number), `frontend/components/crew/ScopeBody.tsx` (three numbers), `frontend/app/employee/profile.tsx` (the Emergency contact box goes); plus this round's own saved brief, spec and prototype under `memory/specs/crew/`, its report, its pictures and its PRD note. Nothing under `app/admin/*` or `components/settings/*`; the backend, `strike-system.tsx`, `onboarding.tsx`, `must-reads.tsx`, `(tabs)/dashboard.tsx`, `(tabs)/jobs.tsx`, `components/crew/JobPicker.tsx` and `backend/content/legal/*` untouched. No new package, no env change. If something you need is not on this list, stop and say so in the report rather than widening.
2. The numbers and the rule in §3 are what to build; the prototype shows the look (its own CSS numbers differ slightly). No words change apart from the one box going. No notices, no banners, no pop-ups. The crew app has no AI of any kind. Where the prototype and the spec differ, the spec wins.
3. Testing agent at **390 × 844 first, then 360 × 800**, with a **phone user agent and touch**, on the `TS_` tenant, seeded and reached only through the dry-run test server (`PTHQ_TEST_BASE_URL` set), never the preview backend; set the demo's key (`pthq_crew_demo_v1:{crew id}` = `1`) before signing in: §4 items 1–8.
4. No `pytest` run of any kind (nothing in the backend changes; a bare `pytest` seeds against the preview backend — PRD, 28 Nov).
5. `TS_` rows only, deleted at the end (0 left); the owner's real tenant read-only; no `rm -rf` outside `memory/tmp` and `/tmp`.
6. Create the What's new entry as a **Draft** card in the current draft (text in §5). Never publish.
7. The pictures the owner must see go under `memory/reports/roundC16/` and are committed (§4 item 7).
8. Report at the end, starting with the words **"Round C16 done"**, as `memory/reports/roundC16-report.md`: each verify item (§4) as agent-tested or Unverified at both sizes; the changed files; env changes (none); then a "spec silences" list for the owner. Then stop. Do not start another round. Do not offer next action items.

Spec (verbatim from `c16-small-fixes-notes.md`):

# C16 — Four small fixes on the crew app (spec v1, 4 Dec 2026)

Josh, 4 Dec: Got it "option b" (the outline); the repeated address under the job name "yes"; the three gaps on the job page "fix it"; the Emergency contact box "yes remove the box and i will remove it from the admin side too". Prototype `c1-crew-shell.html` (272,094 bytes, md5 82f4b8b0917febcc063566d5dd0a444c) at 390 × 844, then 360 × 800: `?screen=job&id=j1&long=1` (a job named after its address), `?screen=job&id=j1`, `?screen=must&must=2`, `?screen=profile`. Live facts read from `main` at 3ffc723.

## 1. What this round builds

1. **Must reads:** the Got it button is an outline (white, a thin line, dark words) instead of solid purple — the same look as Got it on Coaching.
2. **The line under a job's name** leaves the address out when the name already holds it. Today it only does so when the two are exactly the same.
3. **The job page** gets more room in the three places Round C14 left as they were.
4. **The crew's Profile** no longer has an Emergency contact box.

No words change apart from that one box going. No backend change.

## 2. Live facts (main at 3ffc723)

- `frontend/components/crew/MustReads.tsx:33–34` — the not-yet-read Got it: a `Pressable` with `backgroundColor: t.colors.accent`, its `Text` `color: '#fff'`. The card is shared by the Must reads screen and the joining wizard. Coaching's Got it is already an outline (`app/employee/strike-system.tsx:64–65`: `borderWidth: 1, borderColor: t.colors.borderStrong`, text `t.colors.textPrimary`).
- `frontend/app/employee/(tabs)/_layout.tsx:203–208` — `jobSub` leaves the client or the address out only when it **equals** the job's name. Its four callers: `project/[id].tsx:72` (the job page), `(tabs)/jobs.tsx:35`, `(tabs)/dashboard.tsx:118` (today's job card), `components/crew/JobPicker.tsx:23`.
- `frontend/app/employee/project/[id].tsx:63` — the header block `paddingBottom: 16`; `:86` — the first section label `marginTop: 14`.
- `frontend/components/crew/ScopeBody.tsx:77` — the progress bar's block `paddingBottom: 0`; `:91` — each area's header `marginTop: 24`; `:106` — the tick `minHeight: 56`; `:112` — the line `minHeight: 56, paddingVertical: 14`.
- `frontend/app/employee/profile.tsx` — `emergency` in the form state (`:29`), filled from `emergency_contact` (`:43`), sent as `emergency_contact` on Save (`:56`), the field itself (`:86`, test id `crew-profile-emergency`).

## 3. The change

**`components/crew/MustReads.tsx`** — the not-yet-read button only: `backgroundColor: t.colors.surface`, `borderWidth: 1`, `borderColor: t.colors.borderStrong`; its words `color: t.colors.textPrimary`; while pressed, `backgroundColor: t.colors.surfaceSunken`. Its height (40), padding, radius, the dimmed look while busy, and the green "✓ Got it" after a tap stay as they are.

**`(tabs)/_layout.tsx` — `jobSub`:** the address is also left out when **the job's name contains the address's first three words** — compared on letters and digits only, capitals ignored, whole words. An address of one or two words is left out only when the name contains all of them. The client rule is unchanged.

```ts
const words = (s?: string | null) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
export const jobSub = (j: Pick<CrewJob, 'name' | 'client_name' | 'address'>) => {
  const parts: string[] = [];
  if (j.client_name && j.client_name !== j.name) parts.push(j.client_name);
  const head = words(j.address).split(' ').slice(0, 3).join(' ');
  const inName = !!head && ` ${words(j.name)} `.includes(` ${head} `);
  if (j.address && j.address !== j.name && !inName) parts.push(j.address);
  return parts.join(' · ');
};
```

| Job name | Address | The line under the name |
|---|---|---|
| 12 Harbourside Promenade, Docklands | 12 Harbourside Promenade, Docklands VIC 3008 | the client alone |
| 12 Harbourside Promenade — whole house repaint | 12 Harbourside Promenade, Docklands VIC 3008 | the client alone |
| Wattle St repaint | 14 Wattle St, Brunswick | client · address (the name has no "14") |
| 114 High St shopfront | 14 High St, Kew | client · address ("14" is not the whole word "114") |

Directions still opens the full address. Nothing else reads `jobSub`; all four callers follow the rule.

**`project/[id].tsx`** — `:86`, the first section label: `marginTop: 14 → 24`.

**`components/crew/ScopeBody.tsx`** — `:77`, the progress bar's block: `paddingBottom: 0 → 8`. `:106` the tick and `:112` the line: `minHeight: 56 → 64` on both (a one-line row grows by 8 px; a two-line row is already taller and does not change).

**`app/employee/profile.tsx`** — remove the Emergency contact field (`:86`), `emergency` from the form state (`:29`, `:43`) and `emergency_contact` from what Save sends (`:56`). Nothing is sent for it any more, so a value already stored is left exactly as it is.

Not touched: the backend (the crew self-edit list in `routes/employees.py` still names `emergency_contact`; that, the owner's own Emergency contact boxes and the Crew notice's wording are the admin chat's), `app/admin/*`, `components/settings/*`, `strike-system.tsx`, `onboarding.tsx`, `must-reads.tsx`, `(tabs)/dashboard.tsx`, `(tabs)/jobs.tsx`, `JobPicker.tsx`.

## 4. Verify (testing agent, 390 × 844 first, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run test server, the demo's key set first; the owner's tenant read-only)

Seed: a TS_ job whose name begins with its own street address (for example name "12 TS_ Harbourside Promenade — whole house repaint", address "12 TS_ Harbourside Promenade, Docklands VIC 3008", a TS_ client); a second TS_ job whose name does not hold its address; a quote on the first job with a one-line row and a two-line row; one unread must read; an `emergency_contact` already stored on the TS_ crew member.

1. Job page, the first job: `crew-job-sub` shows the client's name alone. The second job: client · address. Directions opens the full address on both.
2. The Jobs list, the Dashboard's job card and the job picker on the time clock show the same line for the same job.
3. Job page spacing: the first label's `marginTop` is 24; the progress bar's block has `paddingBottom` 8, so the first area's label starts 32 px under it; a one-line row and its tick are 64 px tall; a two-line row is as tall as before; the tick still works and a tap on it never opens the line.
4. Must reads (the screen, and the joining wizard's step): the unread Got it is white with a 1 px line and dark words; a tap turns it to the green "✓ Got it" and posts as before. Coaching's Got it looks as before.
5. Profile: no Emergency contact box; Save sends no `emergency_contact` (read the request); the value stored before is still there after Save; name, date of birth, mobile, address and suburb save as before.
6. Nothing scrolls sideways at either size.
7. Pictures at 390 wide, committed under `memory/reports/roundC16/`: the top of the first job's page (name, the line under it, buttons, first label), Must reads with an unread card, the Profile's details.
8. Housekeeping: only the five files of §3 in the code diff; `app/admin/*` untouched; no backend change and no `pytest` run; TS_ rows deleted, 0 left; no `rm -rf` outside `memory/tmp` and `/tmp`; nothing published.

## 5. What's new — Draft (never published)

One card added to the current draft, in the shape of the cards already in it. Title **Small touches for your crew**. Text: "The crew's job page has more room, and a job named after its address no longer shows the address twice. Got it on Must reads is a quieter button. The crew's Profile no longer asks for an emergency contact."

## 6. Decisions (taken 4 Dec; reversible)

1. **The address rule applies wherever that line shows** (four places), not only on the job page.
2. **Three words** decide it. Alternative: the part of the address before its first comma.
3. **A stored emergency contact is left in place**, not erased. The owner's side of it is the admin chat's (Josh: "I will remove it from the admin side too").
4. **Got it is an outline**, as on Coaching.

## 7. Test ids

None new. `crew-profile-emergency` goes. Used: `crew-job-sub`, `crew-job-title`, `crew-job-directions`, `crew-scope-progress`, `crew-scope-area`, `crew-scope-line`, `crew-scope-tick`, `crew-must-gotit`, `crew-onb-must-gotit`, `crew-coaching-gotit`, `crew-profile`, `crew-profile-name`, `crew-profile-save`.
