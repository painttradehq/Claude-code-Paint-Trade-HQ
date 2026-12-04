# For the admin chat — Emergency contact goes (Josh, 4 Dec 2026)

Josh's word, 4 Dec: "yes remove the box and i will remove it from the admin side too." The crew chat is taking the Emergency contact box off the **crew's own Profile** (Round C16: `frontend/app/employee/profile.tsx` — the field and what Save sends; nothing else). Everything below is the admin side's and is **not** touched by the crew round. Facts read from `main` at 3ffc723.

## What still names an emergency contact after the crew round

1. **The Crew notice** — `backend/content/legal/crew-notice.md`, under **What is collected**: "Your name, date of birth, phone, email and emergency contact." Suggested wording: "Your name, date of birth, phone and email." A change of wording means a new version and date in the header line (today `Version 1.0-draft · 25 October 2026`). The crew chat is building a one-time screen that shows crew the notice again when its version changes (Round C17), so the version line is what triggers it.
2. **The owner's own boxes** — `frontend/app/admin/employee-detail.tsx:89` (Edit details, `emergency_contact`), `frontend/components/employees/EmpDialogs.tsx:53` (Add employee), and where the employee page shows it (`frontend/components/employees/detail/FileCard.tsx:79`, the Contact section).
3. **The server** — `backend/models/employee.py` (`emergency_contact` on the create, update and read models), `backend/routes/employees.py`: the finish route (`:180`), the two create paths (`:229`, `:300`), and the crew self-edit list (`EMPLOYEE_SELF_EDITABLE`, `:475`).
4. **What is already stored** — crew records can hold an `emergency_contact` today. The crew round leaves stored values alone. After it, a crew member can no longer see or change theirs, while the owner still sees and edits it on the employee page. Whether to keep, hide or erase them is Josh's call; nothing has been decided.
5. **Tests that send the field** (they pass today and only matter if the server stops accepting it): `test_crew_signup_audit.py`, `test_admin_crew_settings_effect.py`, `test_fix6b_pay_rate_and_crew.py`, `test_r44_hygiene.py`, `test_six_small_fixes.py`, and others found with `grep -rl emergency backend/tests`.

## What the crew chat will not do

Touch `app/admin/*`, `components/employees/*`, `backend/content/legal/*`, or the server's handling of the field.
