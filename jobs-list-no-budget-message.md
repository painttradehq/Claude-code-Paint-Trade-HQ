# The jobs list: no "over budget" on a job with no cost budget — SENT 30 Nov 04:06 UTC as Job 2 of `four-jobs-30-nov-message.md`, on Josh's word

**Why:** the Job money round (`job-money-before-gst-message.md`, built 30 Nov, `c83c8aa` and `7fa36f5`) made the job page's card say "No cost budget" when a job's quote carries no labour hours and no material costs. This chat's brief named the card only, and Emergent reported the gap: the jobs list still draws its cost-against-budget bar and raises "Cost … over budget" for such a job.

**What the code shows** (app repo `59944df`, `app/admin/projects.tsx`): `derive()` raises the flag `Cost {amount} over budget` for a job in progress whenever cost to date is above the budgeted cost, which puts the job under Needs attention; the board's card draws the bar and "Cost {x} of {y} budget"; the list has a "Cost · budget" column. With a budget that is overhead alone, every job that has started reads as over budget.

No prototype: a bar and a flag are taken away, nothing is added.

---

## The message for Emergent

# The jobs list: no "over budget" on a job with no cost budget

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat. A small follow-up to the Job money round, closing the gap you reported: the jobs list still shows its cost-against-budget bar and its "over budget" flag for a job with no cost budget. It is not an answer on photos and documents; that waits for Josh's word.

**Where:** `app/admin/projects.tsx` only. It reads the snapshot's own "no cost budget" answer — no new rule, no server change.

For a job the snapshot reports as having no cost budget:
1. **No flag:** "Cost {amount} over budget" is not raised, so the job is not under Needs attention for that reason. Its other flags are untouched.
2. **The board's card:** no bar; the line reads "Cost {cost to date} · no cost budget".
3. **The list's "Cost · budget" cell:** the cost to date, and under it "no cost budget" in the muted style.

A job with a cost budget is exactly as it is today.

## Checks

With the testing agent, a TS_ admin, **1440 then 1024**:
1. A TS_ job in progress with no cost budget and costs logged: no "over budget" flag, not under Needs attention for it, no bar on the board, the two texts on the board and in the list.
2. A TS_ job with hours on its quote and cost above the budget: the flag, the red bar and "Cost {x} of {y} budget" as today.
3. The job page's card and the list agree on which jobs have no cost budget.
4. Nothing runs off sideways at either width.

## Rules

This change only — nothing from your own suggestion list, nothing from the audit or the review. No notices or banners. No key, password or admin id in any reply. Report: a short section at the end of `memory/reports/job-money-before-gst-report.md`. No new What's new card. Save to GitHub and Publish are Josh's clicks.
