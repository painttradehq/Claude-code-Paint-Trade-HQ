# Crew documents open only for a signed-in person (Option A) — written 30 Nov on Josh's answers; sent as Job 1 of `four-jobs-30-nov-message.md`

Josh, 30 Nov, to Emergent's plan: "Option A: close only the documents (licences, ID, certificates). Profile photos stay open by link." and, on the crew app's one change, "include it."

## What the code shows (app repo `d8ff0f1`)

- `GET /api/blobs/{id}` (`routes/blobs.py`) serves any image or video by its id, and a PDF only of kind `employee_file`. No sign-in; `Cache-Control: public, max-age=31536000, immutable`.
- Crew photos and crew documents are both stored as kind `employee_file` (`services/employee_files.offload`). **They differ by the stored name:** a profile photo is saved as `photo.{ext}`; a document is saved under its document key (`offload_documents`: `{key}.{ext}`).
- The admin's employee page opens a document's link in a new tab. The crew app opens its own documents through `utils/crewFiles.ts` `openStored` (called from `app/employee/profile.tsx`): on a phone app it already fetches the file with the sign-in; **in a browser it opens the bare link** — that is the one line that would break.
- A signed contract's signature already has its own signed-in route (`GET /employee-contracts/{id}/signature`); the owner's business signature is a brand image used on quotes and PDFs and stays open.

## Note for the crew chat

`crew-chat-note-crew-documents-gate.md` — one function in `utils/crewFiles.ts` is changed by this admin round, on Josh's word.
