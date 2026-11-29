# For the crew chat — an archived project leaves the crew app

From the admin chat, 29 Nov 2026. Josh passes this on. It is a note, not a brief. Nothing here is sent yet — the admin round waits for Josh's "send".

## What Josh decided

"All documents such as estimates, invoices, projects — regardless of whether they have payment records — are archivable … and only come back if the action is undone. And the Archive is the only place that has the Delete forever option."

So a project can be **archived** from the admin app (today it can only be deleted), and **restored** from the Archive exactly as it was.

## What it means for the crew app

- **An archived project is in none of the crew's reads** — the job list, the job's page, the clock-in picker, the daily report's picker, the scope ticks. On Restore it is back with its crew, dates and ticks untouched.
- **Server only.** The admin round adds the "leave out an archived project" filter to the crew's reads under `/projects/mine…` in `routes/projects.py`. Nothing under `app/employee/*` or `components/crew/*` is touched.
- **A crew member clocked in on a project when it is archived** stays clocked in and clocks out as usual. Hours already clocked stay on the timesheets, with the project's name.
- Nobody is notified of an archive or a restore.

## What the crew app may want (yours to decide)

A crew member who has an archived project open — its page, a half-written daily report, a tick — will get the server's "not found" on the next call. If that needs kinder words on the crew's screen, it is a crew round.

## Where it is written

`archive-anything-message.md` (the admin round, draft) and the prototype `archive-anything.html`, on branch `claude/build-request-xufpxo`.
