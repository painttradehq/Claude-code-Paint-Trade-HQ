# Round C21 — verdict: ACCEPTED (22 Dec 2026)

Read from GitHub main cae16e7 (code in 8c1fb4d). Two passes: inventory, then every changed line against `c21-notice-gate-notes.md`.

- Only the files in rule 1 changed; `app/admin/*`, `components/settings/*` and the notice text untouched. The saved spec is byte-for-byte what was sent (their saved round message points to it instead of repeating it).
- Server: both routes take the person from the token; never asks an unfinished member or the owner's own row; joining-day time and IP not touched; a second tick writes nothing; the new IP is left out of the sign-in payload.
- App: a failed check opens the app; a reply for someone who has signed out is dropped; the gate comes after the sign-in guard and the wizard, so no loop; `next` only goes to crew pages.
- Heading: label → What was quoted → Open the quote → Added work; no label over added work alone. Seen in the committed picture, as is the gate.
- Only the box ticks, not the words beside it (the second form the spec allowed).
- Agent's count: 34 passed, 1 failed (not re-run by me). The failure, `test_crew_signup_audit::test_09`, is older: it invites a made-up crew id, refused since B-160 (17 Dec, 17a09c0). The test is out of date, the app is right.
- Unverified: finishing the wizard and then seeing no gate; "No connection. Try again."; the phone build's way of opening the notice; real phones. The What's new draft card is the agent's word (it is not in GitHub).
