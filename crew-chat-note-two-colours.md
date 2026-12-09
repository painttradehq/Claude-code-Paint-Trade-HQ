# For the crew chat — one paint in two colours on a job (9 Dec)

From the admin chat. Nothing for you to build; so you do not fix the same thing twice.

- **What is wrong today (server, `routes/projects.py` `_job_colours`):** since the admin chat's round of 7 Dec ("a colour typed on the job wins beside each line"), a job with **two paint rows of the same product, each with its own typed colour**, shows the crew the **first** colour beside every line of that product — on the job screen and in Scope. Run here on the app's own functions: Living room walls and Master bedroom walls, Blue Fin and Vintage Blue typed on the job → both lines show Blue Fin.
- **The fix, with the admin chat (server only, no file under `app/employee/*` or `components/crew/*`):** a colour typed on the job wins beside a line only when the job has exactly one typed colour for that product; with two or more different typed colours, each line keeps the quote's own colour. The paint list is unchanged — every job row with its own colour. The shape of the answer to the crew app is the same.
- **State:** written (`job-paint-faults-message.md` on the admin chat's branch), goes to Emergent after the round it is building now. Not built yet.
- **Also coming on the job's paint rows (admin side, server shape unchanged):** tins can be set by hand on the job's Paint card, so a job row's `size_label` / `quantity` may read "1 × 10L" where the app would have fitted something else; and a size with no price no longer wins the fit on a job.
