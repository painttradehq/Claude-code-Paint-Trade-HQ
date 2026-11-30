# For the crew chat — one crew function changed by an admin round, on Josh's word

From the admin chat, 30 Nov 2026. Josh passes this on. It is a note, so the crew chat knows what changed and why.

## What Josh decided

He ran a security audit at Emergent. Its finding: a crew document (licence, ID, certificate) opens for anyone who holds its link, with no sign-in, and is marked cacheable for a year. He chose **Option A — close only the documents; profile photos stay open by link** — and, asked whether the crew app's one change should wait for the crew chat, said **"include it"**, so the lock and the crew's fix go out in one publish.

## What changes on the crew side

- **`frontend/utils/crewFiles.ts`, `openStored`** — in a browser it opened a stored document's bare link in a new tab. It now does what the phone path already did: fetch the file with the crew member's sign-in, then open that copy. Nothing else in that file changes.
- **Nothing under `app/employee/*` or `components/crew/*` is touched.** `app/employee/profile.tsx` still calls `openStored` as before.
- **Server:** `GET /api/blobs/{id}` now answers a crew document only to a signed-in person of the same business — the owner, a team admin with crew access, or the crew member it belongs to. Anyone else gets "not found". Profile photos, job photos and every other picture are as before.

## What the crew chat may want to check

Any crew screen that shows a crew **document** as a picture on the page (not through "View") would now show nothing. The admin round's brief tells Emergent to stop and report if it finds one, rather than change a crew screen.

## Where it is written

`crew-documents-gate-message.md` and `four-jobs-30-nov-message.md` on branch `claude/build-request-xufpxo`.
