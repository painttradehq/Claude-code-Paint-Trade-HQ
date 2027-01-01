---
name: paint-takeoff
description: Measure a floor plan for painting and prepare a draft estimate. Use when given a PDF or architectural drawing and asked for painting quantities, a takeoff or a quote.
---

# Paint takeoff

Status: early. Rules come from tests on a sample plan, not yet from real jobs. Source of each rule: `LEARNINGS.md`.

## Order of work
1. **Scale.** Read it from the sheet, then check it against a printed dimension. Distrust it if the sheet states several scales, says "not to scale", or names a paper size the page does not match.
2. **Rooms.** Use the room names as starting points. Measure inside face to inside face. Compare with any printed room size and report a mismatch over 5%.
3. **Openings.** Count door swings and door or window codes. A swing and its label are one door.
4. **Quantities.**
   - Walls = perimeter x height, less openings when the business deducts them
   - Ceiling = floor area
   - Skirting = perimeter less door widths
   - Cornice = perimeter
   - A door between two rooms reduces both rooms' walls but is counted once
5. **Price.** Quantity x the business's own rate, then markup, then GST.

## Never
- Never invent a rate, a ceiling height or a scale. Leave it blank and list it as outstanding.
- Never treat door swings, furniture or text as walls.
- Never call an estimate checked until a person has confirmed the scale and every room.

## Always say
- Which sizes are assumptions (default door and window sizes)
- Which rooms could not be measured
- That exteriors are not covered yet
