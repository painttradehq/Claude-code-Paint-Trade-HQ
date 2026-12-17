# Moving a job's start moves the whole job (B-162) — SENT 17 Dec ~00:14 UTC on Josh's word ("please change the code so it is changeable")

Josh, 17 Dec ~00:00 UTC (10:54 Melbourne), with a screen recording of the job page for EST-0062 (37 Erskine Street, Middle Park; Start 18/12/2026, Target finish 23/12/2026, "Starts in 1 day"): "the project page does not allow me to change the starting date on the accepted projects one day before start. that date has been set by mistake please change the code so it is changeable even on the day before starting."

**What the recording shows (frames read here):** he picks Start 18/01/2027 → the "Move 37 Erskine Street, Middle Park?" pop-up (Starts Mon 18 Jan instead of Fri 18 Dec; the calendar, the project's dates, Quote EST-0062's start date) → Move job → the toast **"The target finish can't be before the start date."** and Start goes back to 18/12/2026. **It is not a "day before start" rule.** Read from the code at `285fca8`: the job page's Start sends only `start_date` (`app/admin/project/[id].tsx` ~150 and ~241: `setMove({ s: v, en: '' … })`, then `put({ start_date })`); the server refuses a start after the target finish (`routes/projects.py` `update_project`, B-018). The calendar drawer's Reschedule refuses the same way ("Target finish must be after the start", `components/calendar/CalDrawer.tsx` ~46–48). **Workaround told to Josh:** change the Target finish first, then the Start. Bug number B-162.

---

## The message for Emergent

# Moving a job's start moves the whole job — B-162

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

From the admin chat, on Josh's word, with his screen recording from the live app. **Front end only, one commit.** It is not an answer to any other open point of yours or to your "next action items". **No server change. Nothing under `app/employee/*` or `components/crew/*`. No stored row is rewritten. Do not run the whole suite.** Restart the preview's front end before any on-screen check.

**Seen on the live app:** a job Start 18/12/2026, Target finish 23/12/2026. Start changed to 18/01/2027 → "Move …?" → Move job → toast "The target finish can't be before the start date." and Start goes back. The job page's Start sends only `start_date` (`app/admin/project/[id].tsx`: `setMove({ s: v, en: '' … })` then `put({ start_date })`); the server's rule (a start can't be after the target finish) refuses it. The calendar drawer's Reschedule (`components/calendar/CalDrawer.tsx` `reschedule`) refuses the same move on the page ("Target finish must be after the start").

1. **Changing the Start moves the job:** on the job page and in the calendar drawer's Reschedule, a new Start moves the **Target finish by the same number of days**, so the job keeps its length (18–23 Dec moved to 18 Jan → 18–23 Jan). Both dates go in **one save** (`start_date` and `target_end_date` together, as the calendar drawer already sends them).
2. **The "Move …?" pop-up says both dates:** "Starts Mon 18 Jan instead of Fri 18 Dec, and finishes Sat 23 Jan instead of Wed 23 Dec." The list of places is unchanged (the calendar, the project's dates, the quote's start date when the quote follows).
3. **A job with no target finish:** only the start moves, as today.
4. **Changing the Target finish** stays as today — it changes only the finish (the job's length); a finish before the start is still refused with today's sentence.
5. Moving works on any day — before the start, the day before, or after — as long as the job isn't archived (unchanged).
6. The activity line written on a move names both dates.

## Checks

**On screen — testing agent, the TS_ business, the front end restarted,** at 1440 and 390:
- a TS_ job (from a TS_ quote with a picked start date) 18–23 Dec → job page Start → 18 Jan → the pop-up names both new dates → Move job → Start 18 Jan, Target finish 23 Jan, saved; the quote's start date follows; the calendar shows the bar on 18–23 Jan;
- the same from the calendar drawer's Reschedule;
- Start moved one day earlier → finish one day earlier;
- Target finish changed alone → only the finish moves; a finish before the start → today's refusal;
- a job with no target finish → only the start moves;
- "Keep it" → nothing changes and the box goes back.
- **At 1440 nothing else on the job page or the calendar moves.**

**In-process:** none needed — no server change. The TypeScript check passes for the files touched.

## What's new

Add to the Draft card for this round, "Move a job by its start date": "Changing a job's start date now moves the whole job — the target finish moves with it, so the job keeps its length." Draft only.

## Rules

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/move-start-date-report.md`, with pictures at 1440 and 390 of the pop-up and the job after the move. Save to GitHub and Publish are Josh's clicks.
