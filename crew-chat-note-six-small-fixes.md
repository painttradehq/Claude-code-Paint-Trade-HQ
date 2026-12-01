# Note for the crew chat — six small fixes (admin round, SENT to Emergent 1 Dec 10:24 UTC)

From the admin chat, 1 Dec. A small admin round went to Emergent on Josh's "send it" (`six-small-fixes-message.md`). **One round at a time: hold crew rounds until this one reports.** Nothing under `app/employee/*` or `components/crew/*` is touched. Three things in it reach the crew side through the server:

## 1. Crew sign-in finds an email saved with a capital letter

`POST /employees/login` today looks for the exact lower-cased email. An admin's edit of a crew member's email was saved as typed, so a record saved with a capital could never sign in — one confirmed cause of "Invalid credentials" with the right password.

The round changes the lookup only: the exact email first, as today; if none, once more ignoring capitals and spaces at either end of the stored email (as the password-reset route already matches). Exactly one record → carry on as today. None or more than one → "Invalid credentials", as today. The password check, the pending-approval and flag messages and the attempt limit are not changed. The sign-in screen and its words are yours and are not touched.

From then on an admin's edit saves the email trimmed and lower-cased, and refuses one another crew member already has.

## 2. A crew member's profile save records only what really changed

`PUT /employees/{id}` wrote a history row listing every field sent. The crew's profile form sends six fields on each save, so one changed phone number showed the admin six lines.

The round records only the fields whose value differs from the stored one, and writes no row when nothing differs. What the crew app sends and what it gets back are unchanged.

## 3. A job's start date moved by the admin

Unchanged for the crew: the "start changed" notice goes out as today. New on the admin side only: the quote's start date follows the job, and the admin is asked first.

## Still yours from Josh's list of 30 Nov

The welcome video for someone who has already joined; the "Joining a crew?" line on sign-in; the sign-in screen's side of "credentials not valid"; the theme; the crew's side of messages to everyone; the phone app. See `crew-chat-note-josh-list-30-nov.md`.
