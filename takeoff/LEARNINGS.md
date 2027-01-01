# Learnings log

Every entry: what went wrong, why, the rule, and the test that guards it. Add one whenever a real drawing surprises us.

## Step 1: interior floor plan (sample plan only, no real drawing yet)

| # | What happened | Cause | Rule | Guarded by |
|---|---|---|---|---|
| 1 | Bath measured 3.05 m, not 3.60 m; hall cut in half | Door swings and leaves were read as walls | Find and remove door swings before measuring | `plan.test.mjs` |
| 2 | Pieces of wall and door vanished | The PDF holds blank text items as wide as the gap between labels, and the text eraser used them | Ignore blank text | `plan.test.mjs` |
| 3 | L-shaped room lost its corners | Area grew back in a diamond shape | Grow diagonally too, but never between touching wall pixels | `core.test.mjs` |
| 4 | Hall measured 1.85 m wide, not 1.20 m | Area spilled into doorways | Drop strips narrower than a doorway | `plan.test.mjs` |
| 5 | Guess that faint lines hid the doors was wrong | Five darkness settings gave nearly the same result | Look at the picture the engine sees before tuning numbers | n/a |

Result on the sample: 5 of 5 rooms, 4 of 4 doors, 4 of 4 windows. Largest size error 0.05 m (about 1.4%).
The sample is clean and made by us. It does not show how the tool does on real drawings.

## Real drawings

Record for each: drawing type, scale found?, rooms right / total, doors, windows, our quantities against the quoted ones, and new rules.
Leave out client names and addresses.

None yet.
