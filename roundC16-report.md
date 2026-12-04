# Round C16 — verdict (4 Dec 2026 UTC, read from `main` at 3bb3f49; the C16 commits are e2918de, 84239a6 and 3bb3f49 "Round C16 done")

**ACCEPTED. Nothing blocking.** The round's code diff (cac4e7d → 3bb3f49) is exactly the brief's rule-1 list, six files: `components/crew/MustReads.tsx`, `app/employee/(tabs)/_layout.tsx`, `app/employee/project/[id].tsx`, `components/crew/ScopeBody.tsx`, `app/employee/profile.tsx`, `app/employee/daily-report/new.tsx`. Plus the saved brief (14,048 B, md5 d23427d9… — matches what was sent), the spec, the prototype (272,152 B, md5 1561b677… — matches), the report, three pictures and the PRD note. Nothing under `app/admin/*`, no backend file.

Read by me from the diff, against spec v1.1 §3 — every line as written:

- **Got it** (`MustReads.tsx:33–34`): the style is now a function — white surface, a 1 px `borderStrong` line, `opacity: busy ? 0.6 : 1` kept, `surfaceSunken` while pressed; the words `textPrimary`. The green "✓ Got it" untouched.
- **`jobSub`** (`(tabs)/_layout.tsx:203–211`): the `words` helper and the rule exactly as the spec's code — the address is left out when it starts with a street number and the name holds its first three words.
- **The daily report's job row** (`daily-report/new.tsx:18`): `projectSub: jobSub(j)`, `jobSub` added to the import.
- **The job page**: the first label `marginTop: 14 → 24` (`project/[id].tsx:86`); the progress block `paddingBottom: 0 → 8` (`ScopeBody.tsx:77`); the tick and the line `minHeight: 56 → 64` (`:106`, `:112`).
- **The Profile** (`profile.tsx`): the Emergency contact field, its form state and its place in Save are gone; nothing else changed.
- **Pictures** (committed, seen — `evidence/c16-round-built-from-github.png`): the job page with the client alone under a name that begins with its address and the wider gaps; Must reads with an outlined Got it; the Profile with no Emergency contact box.

## Open (none blocking)

1. **The joining wizard's must-read step was not seen on screen** (the agent's script could not get past the details step). It draws the same card as the Must reads screen, so the same code makes the button.
2. **The list checks were re-done by the agent itself**, not its testing agent, after the first seed put the address in a field the crew routes do not read.
3. **A job with no client and a name that holds its address** now shows no line at all under the name (nothing is left to show).
4. **The What's new card** ("Small touches for your crew", draft #47, 32 cards, unpublished) is not marked for crew, like the other crew-round cards.
5. **Web only**; the pressed shade on Got it was not looked at.
6. **A stored emergency contact** stays on the record; the owner's side and the Crew notice's wording are the admin chat's (their note is saved in the job, waiting for Josh's decisions there).

---

# The agent's report, verbatim (`memory/reports/roundC16-report.md`)

Round C16 done

Spec `memory/specs/crew/c16-small-fixes-notes.md` · message `memory/specs/crew/c16-round-message.md` · prototype saved over `memory/specs/crew/c1-crew-shell.html` (272,152 bytes, md5 1561b67770a87e7cfa9ab0292cdaf139 — both matched).
Code commit `84239a6`. Pictures: `memory/reports/roundC16/` (job-top-390.png, must-reads-390.png, profile-390.png).

## Verify (§4) — 390 × 844, then 360 × 800, iPhone UA with touch, TS_ Alpha through the dry-run server

| # | Item | 390 | 360 |
|---|---|---|---|
| 1 | Job page: job A's line is the client alone ("TS_ Harbour Client"); job B's is "TS_ Wattle Client · 14 TS_ Wattle St, Brunswick"; Directions opens the full address on both | agent-tested | agent-tested |
| 2 | The same line on the Jobs list, the Dashboard's card (A), the time clock's picker (opened from Sign in) and the daily report's job row | tested by me (see below) | tested by me |
| 3 | Spacing: first label margin-top 24; progress block padding-bottom 8; single-line row and its tick 64 px; two-line row 66 px (56 + 14 + 14 padding never bound it — as before); a tap on a tick does not open the line | agent-tested | agent-tested |
| 4a | Must reads: unread Got it is white (rgb 255,255,255), 1 px solid line (rgb 216,211,199), dark words (rgb 30,28,26); a tap gives the green "✓ Got it" and POSTs `/employee/must-reads/{id}/got-it` → 200 | tested by me | tested by me |
| 4b | The joining wizard's step shows the same outline | **Unverified** | **Unverified** |
| 5 | Profile: no Emergency contact box; Save's body holds only address, dob, name, phone, suburb_state_postcode; the stored emergency contact is still on the record; the five fields save | agent-tested | agent-tested |
| 6 | Nothing scrolls sideways (job A, job B, Jobs, Dashboard, Must reads, Profile, new daily report) | agent-tested | agent-tested |
| 7 | Pictures at 390, committed | done | — |
| 8 | Housekeeping: only the six files of §3 in the code diff; `app/admin/*` untouched; no backend change; no pytest run; TS_ rows 0 left; no `rm -rf`; nothing published | done | done |

**Item 2, how it was tested.** The testing agent's seed put the address in a field the crew routes do not read, so its lists had no address at all and its "client alone" for job A there proved nothing; it also could not open the picker. I re-seeded with the right field (`location_address`) and ran `test_reports/c16_ui_main.py` at both sizes. Seen at both: Jobs list — A "…In progress · TS_ Harbour Client", B (Coming up) "…TS_ Wattle Client · 14 TS_ Wattle St, Brunswick"; Dashboard card — A, client alone; the picker from Sign in — A client alone, B client · address; the daily report's job row — A, client alone (and its own picker the same).

**Item 4a.** The agent's 360 run found the must read already ticked. I seeded a must read through the owner's settings route and read the button before and after a tap at both sizes.

**Item 4b, why Unverified.** A TS_ crew member who has not finished joining lands on the wizard's details step; my script could not get past it to the must-read step (the step asks for the temporary and a new password and did not move on). The wizard draws the same `MustCard` as the Must reads screen, so the same code makes the button — but it was not seen on screen.

Testing agent report: `test_reports/iteration_c16.json`. No backend test was run.

## Changed files
- `frontend/components/crew/MustReads.tsx` — the unread Got it: outline, pressed shade, dark words.
- `frontend/app/employee/(tabs)/_layout.tsx` — `jobSub` (and its `words` helper), as the spec's code. The spec's six table rows give the six expected lines.
- `frontend/app/employee/daily-report/new.tsx` — `projectSub: jobSub(j)`; `jobSub` added to the import.
- `frontend/app/employee/project/[id].tsx` — first label `marginTop` 14 → 24.
- `frontend/components/crew/ScopeBody.tsx` — progress `paddingBottom` 0 → 8; tick and line `minHeight` 56 → 64.
- `frontend/app/employee/profile.tsx` — the Emergency contact field, its form state and its place in Save removed.
- Not code: the message, spec and prototype under `memory/specs/crew/`, this report, the pictures, the PRD note, the harnesses under `test_reports/`.

## Env changes
None. No new package.

## What's new
One Draft card "Small touches for your crew" added to the current draft (#47, 32 cards), with the §5 text. Not published.

## Spec silences (for the owner)
1. **The What's new card's audience.** The spec says "in the shape of the cards already in it". No card in the draft is marked for the crew, so this one is not either; it reads as a note to the owner ("your crew"). Say if crew should see it.
2. **The daily report's own picker** (not only the time clock's) shows the same line, because it is the same picker. The spec names the time clock's; nothing extra was built.
3. **The wizard step** — the spec asks to see the outline there; it is Unverified (above).
4. **A job with no client** and a name that holds its address now shows no line at all under the name (nothing left to show). The spec's table always has a client.
5. **The pressed shade** on Got it (`surfaceSunken`) was built as written and not looked at on screen (a touch press is too brief to read).
6. **Test data.** TS_ only, through the dry-run server; removed — 0 left; the server is stopped. The must read seeded through the settings route was taken off again before the teardown.
7. **Still open from the admin chat:** the question about the admin side of Emergency contact (boxes, server, stored values, the Crew notice) is unanswered. This round touched none of it.
