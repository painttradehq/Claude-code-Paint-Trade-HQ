# Chart and photo-label fixes — SENT 29 Dec 05:02 UTC on Josh's "yes send both fixes, leave the templates"

Found after the list pages round was saved (`b74c564`) and in the read-through of the presentation round (admin-remaining, 29 Dec 04:07 UTC; parking lot 55). Files: `chart-labels-round/` (3 files + `SHA256.txt`); look reference `business-performance-chart.html`.

---

## The message for Emergent

# Two small fixes: the Business performance chart with real numbers, and suburb-only photo labels

**Josh's rules, first:** no test runs on his account — not signed in to, not read, not written; every database read carries the TS_ business's own filter; seed only through the dry-run server; TS_ rows only, removed after; nothing leaves. The app and his account are live.

**After the slip in the Material round:** every seed and every run starts by checking the dry-run address is set, and stops if it is not.

It is not an answer to your "next action items".

From the admin chat, on Josh's word ("yes send both fixes, leave the templates"). I read the list pages round and your presentation round on **GitHub `main` `b74c564`**. These two fixes come out of that. Leave the presentation templates as they are.

This also answers your question just now: **option 1.** Josh sends the fixed files and their sums, and you copy them exactly. The preview and two pictures he has already added are the look. It needs no new What's New card; the report goes where Rules says below.

- **Nothing under `app/employee/*` or `components/crew/*`.**
- **No backfill.** Never git stash.

## Step 0 — the files Josh is adding to this chat

Josh is uploading four more files:
- `BusinessPerformance.tsx`
- `presentation_pages.py`
- `estimate_presentation.py`
- `SHA256.txt`

`business-performance-chart.html` is already here. It is the look: today's chart against the fix, on four sets of numbers.

**If the three code files aren't in this chat, stop and say so.** Don't rebuild them from this brief.

## Part 1 — put the three files in place, exactly

| File uploaded | Goes to | Today's sha256 (must match before you copy) | sha256 after |
|---|---|---|---|
| `BusinessPerformance.tsx` | `frontend/components/project/BusinessPerformance.tsx` | `be27cb2f764f44ae1f7d1b68859a7f5cf2a026342884a78de6cfe70ecd00b376` | `dc27323657bc9f6d076a31ddcdf758f4c1ca00148716af26d753b13070b1db0d` |
| `presentation_pages.py` | `backend/services/presentation_pages.py` | `f9b45e49a1d9c925de857a4b91e9227332c3d20bfeda012a9560e9784ee7745a` | `0935ab9d00c5c234e23d694b83b0bbda968fe2c13a6b29382eb883f1f575c5ce` |
| `estimate_presentation.py` | `backend/routes/estimate_presentation.py` | `263371640df55adb661c3a33bbf4edef47f57f834c03f03f7751f55f91ec02b3` | `34365093dc220084eeb112eb66502bc5d1c1174f4e87e211226ebfbc493f8f52` |

1. **Check before copying.** Check all three "today" sums first. **If any file in `/app` differs, stop, copy nothing, and tell me which.**
2. **Copy, then check.** Copy all three and check the "after" sums. `tsc` must be clean, and the backend must start.

## What the files change

**A. Business performance chart** (`BusinessPerformance.tsx`, front end only). It uses the same `/projects/stats/yearly` data and the same test ids.

Why: income counts money received in the month it was paid, but expenses count when the work happens. So a painter often has a month with costs and no payment yet, or a loss month. Today's chart has four problems:
- It hides those months' expenses.
- It draws a loss off the bottom of the chart, through the month names.
- It scales to income only.
- Its side labels repeat: `$0k $0k $0k $0k` for a new business.

The fix:
- **Scale:** it takes in expenses and losses, with a solid $0 line when there's a loss.
- **Costs-only months:** a month with expenses and no income shows its expenses bar.
- **Losses:**
  - a loss month's profit dot sits below $0, in red;
  - the Profit number and the readout's Profit turn red when below zero.
- **Side labels** go up in even steps: $0, $250 … $1k for a new business, and $10k steps on a normal year.
- **The four numbers** go in two rows when the card is narrower than 860 px. At 1100 a six-figure amount used to break mid-number.

**B. Suburb-only photo labels** (`presentation_pages.py` `_suburb`, `estimate_presentation.py` `_library`).

Why: the brief said no street address goes to Claude. Two things break that:
- A photo library label with no comma in the job address used the whole address or the job's name, and those labels go to Claude in the Photos and Tailor tasks.
- `_suburb` took the part after the first comma. For "Unit 3, 12 Smith St, Kew VIC 3101", that is "12 Smith St", which Similar jobs then showed on the client's page.

The fix:
- `_suburb` takes the last part before the country, without state or postcode.
- A part with a number in it is never taken as a suburb.
- An address with no comma gives "".
- `_library` uses `_suburb` and no longer falls back to the address or the job name. Such a photo's label is its name, or "Job photo".

## Tests

Add **`backend/tests/test_suburb_labels.py`** with these tests.

**1. `_suburb`, exactly:**

| Address | Suburb |
|---|---|
| `12 Smith St, Kew VIC 3101, Australia` | `Kew` |
| `12 Smith St, Kew VIC 3101` | `Kew` |
| `12 Smith St, Kew` | `Kew` |
| `Unit 3, 12 Smith St, Kew VIC 3101, Australia` | `Kew` |
| `12 Smith St, Kew, VIC 3101` | `Kew` |
| `Unit 3, 12 Smith St` | `` (empty) |
| `12 Smith St Kew VIC 3101` | `` (empty) |
| `3/45 High Street, Port Melbourne VIC 3207, Australia` | `Port Melbourne` |
| `12 Smith St, St Kilda East VIC 3183` | `St Kilda East` |
| `Lot 5, Smith Rd, Kew` | `Kew` |

**2. The photo library, on TS_ jobs through the dry-run server:**
- A job whose address has no comma gives a label without its street or its job name.
- A unit address gives "Kew".

**3. Similar jobs** for a done TS_ job at a unit address show the suburb, not the street.

**4. The Claude Photos task**, with Claude answered in-process as in `test_presentation_makeover.py`: the `<data>` sent carries no street address from any TS_ job.

Change existing test lines only where they assert the old labels, and list any you change.

## Checks on screen

Restart the front end first. Use one dev server, a TS_ business on the dry-run server, and widths **1440, 1100 and 390**.

**Seed** through the dry-run server, in this year:
- a paid month (payment recorded on an invoice);
- a month with expenses and no payment;
- a loss month (expenses above the payments that month).

**Then on Live Projects:**
- The expenses bar shows in the costs-only month.
- The loss dot sits below the $0 line, in red.
- The side labels are all different.
- The readout for the loss month shows Profit in red.
- At 1100 the four numbers sit in two rows and no amount breaks.
- Nothing goes past the edge.

**A second TS_ business with nothing recorded:** the labels read `$0 · $250 · $500 · $750 · $1k`.

**Remove every row you seeded.**

## What's New

**No new card.** These fixes belong under "Cleaner list pages" (id `5020e860-abf9-433c-8375-28dc75794829`, draft #47), whose text stays as it is. Read the draft back and confirm it is unchanged at 68 cards. **Do not publish.**

## Rules

- **Screens:** no notices or banners.
- **Nothing from your suggestion list.** Nothing outside this brief.
- **No key, password or admin id** in any reply.
- **Commit** only the three files, the new test file, any test lines changed, and the report: `memory/reports/chart-labels-report.md`, with pictures in `memory/reports/chart-labels/`.
- **Save to GitHub and Publish are Josh's clicks.**
