# The job page's Labour card is always empty: it reads the wrong field — DRAFT, NOT SENT (waits for Josh's "send"; goes after the paint round)

Josh, 3 Dec, with two screenshots of one job: "I have a job that is reading the labour hours in the calculation but I don't see it in the labours from timeclock." Job money on that page shows "Labour 48.3h · $2,182.75"; the card "Labour from time clock & daily reports" shows $0.00 and "No hours logged yet."

## What the code shows (app repo `092a700`, read-only)

- The card reads `labor?.crew` from `GET /projects/{id}/labor` (`app/admin/project/[id].tsx`, `labRows`).
- The route returns `total`, `hours`, `per_employee`, `reports_count`, `labour_rate_estimated`, `source` (`routes/projects.py`, `get_project_labor`). **There is no `crew` in it.**
- So the rows are always empty: the card shows $0.00 and "No hours logged yet." on **every** job, and the Linked records tile beside it reads "0 daily reports · 0h logged by the crew" — while Job money on the same page works the labour out correctly from the same timesheet sessions.
- The page also reads a per-person `reports` count the route does not give, and writes every rate as "/h" — a person paid by the day would read wrongly once the rows show.

**This chat's earlier answer the same day was wrong for the card.** It read the server route, saw it was wired to the Timesheets, and did not check which field the page reads.

No prototype: the card and its rows already exist in the code; this makes them show.

---

## The message for Emergent

# The job page's Labour card is always empty — it reads the wrong field

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves.

From the admin chat, on Josh's word. A small fix of its own, one commit. It is not an answer to any open point of yours; change nothing for those.

**The fault** — `app/admin/project/[id].tsx`: the page takes its labour rows from `labor?.crew`, but `GET /projects/{id}/labor` returns them as `per_employee` (with `total`, `hours`, `reports_count`, `labour_rate_estimated`). The card "Labour from time clock & daily reports" therefore shows $0.00 and "No hours logged yet." on every job, and the Linked records tile shows "0 daily reports · 0h logged by the crew" — while Job money on the same page shows the labour correctly.

**The fix — the page only; the route is not changed.**

1. The rows come from `per_employee`. The card's total and its hours are summed from the rows as today.
2. **A row** reads "{hours}h @ ${rate}/h", with " (est.)" as today. A person paid by the day (`daily`) reads "{days_worked} day @ ${rate}/day" / "{days_worked} days @ ${rate}/day". The per-person report count is dropped — the route gives none.
3. **The card's sub-line**, when there are rows: "{hours}h · rate from each employee's profile", with "· {n} daily report" / "· {n} daily reports" after the hours when `reports_count` is above 0. With no rows it is as today.
4. **The Linked records tile:** "{reports_count} daily reports" and "{hours}h logged by the crew".

**Nothing under `app/employee/*` or `components/crew/*`.** No server change.

**Checks,** testing agent, a TS_ admin, 1440 then 1024, on TS_ jobs seeded through the dry-run server:
- a TS_ job with signed-out sessions of three TS_ crew members — one paid by the hour, one by the day, one with no pay rate: three rows; the hourly and "(est.)" rows read "/h", the daily one "/day"; **the card's hours and total equal Job money's "Labour {h}h" and its amount on the same page, to the cent**;
- the same job with one daily report on a day with no session → the sub-line says "1 daily report" and the tile "1 daily reports" is not written — singular and plural are right;
- a TS_ job with no sessions → $0.00 and "No hours logged yet.", as today;
- a session of the TS_ owner's own crew record → not listed in the card, and not in Job money;
- nothing runs off sideways.

This round only — nothing from your own suggestion list. No notices or banners. No key, password or admin id in any reply. Report: `memory/reports/labour-card-wiring-report.md`. What's new **Draft** (never publish) — one card in the current draft, title "Labour on the job page": "The Labour card on a job's page now lists each crew member's hours and cost from the time clock. It was showing empty." Save to GitHub and Publish are Josh's clicks.
