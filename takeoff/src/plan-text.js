// Reads the drawing's own text: scale, room names, printed room sizes, door and window codes.
// text items: { str, x, y, w, h } in PDF points, top-left origin.
import S from '../vendor/open-takeoff/scale.cjs';

const ROOM = /^(?:(?:master|main|guest|upper|lower|front|rear|ground|first)\s+)?(?:bed(?:room)?|bath(?:room)?|ens(?:uite)?|en-suite|kitchen|kit|living|lounge|dining|family|meals|study|office|laundry|l'?dry|ldy|wc|w\.c\.?|toilet|powder(?: room)?|pdr|hall(?:way)?|entry|foyer|passage|corridor|rumpus|theatre|media|sitting|retreat|robe|wir|w\.i\.r\.?|pantry|wip|store|storage|garage|reception|meeting(?: room)?|boardroom|activity|nursery|stairs?|landing|mud ?room|gym)(?:\s*(?:room|area|\/|&|\+|\d{1,2}|[a-d]))*$/i;
const DIMS = /(\d{1,2}\.\d{1,3}|\d{4,5})\s*m?m?\s*[x×]\s*(\d{1,2}\.\d{1,3}|\d{4,5})/i;
const DOOR_WIDTHS = new Set(['620', '720', '770', '820', '870', '920']);
const PAPER = { A0: 1189, A1: 841, A2: 594, A3: 420, A4: 297 };

const clean = (s) => s.replace(/\s+/g, ' ').trim();
const metres = (s) => (s.includes('.') ? +s : +s / 1000);

/** Join text pieces that sit on one line with only a word space between them. */
export function joinLines(items) {
  const src = items.filter((t) => t.str.trim()).sort((a, b) => a.y - b.y || a.x - b.x);
  const out = [];
  for (const t of src) {
    const near = out.find((o) => Math.abs(o.y - t.y) < o.h * 0.3 && Math.abs(o.h - t.h) < o.h * 0.3
      && t.x - (o.x + o.w) > -o.h * 0.2 && t.x - (o.x + o.w) < o.h * 0.6);
    if (near) { near.str += (t.x - (near.x + near.w) > near.h * 0.1 ? ' ' : '') + t.str; near.w = t.x + t.w - near.x; }
    else out.push({ ...t });
  }
  return out.map((o) => ({ ...o, str: clean(o.str) }));
}

export function readPlanText(items, pageMm) {
  const lines = joinLines(items);
  const centre = (t) => [t.x + t.w / 2, t.y + t.h / 2];
  const dims = lines.filter((t) => DIMS.test(t.str)).map((t) => {
    const m = t.str.match(DIMS);
    return { at: centre(t), size: [metres(m[1]), metres(m[2])], h: t.h };
  });
  const rooms = lines.filter((t) => ROOM.test(t.str.replace(DIMS, '').trim())).map((t) => {
    const at = centre(t);
    const d = dims.filter((q) => Math.abs(q.at[0] - at[0]) < t.w + t.h * 3 && q.at[1] - at[1] > -t.h && q.at[1] - at[1] < t.h * 3.5)
      .sort((a, b) => Math.hypot(a.at[0] - at[0], a.at[1] - at[1]) - Math.hypot(b.at[0] - at[0], b.at[1] - at[1]))[0];
    return { name: clean(t.str.replace(DIMS, '')), at, printed: d ? d.size : null };
  });
  const doors = lines.filter((t) => /^D\d{1,3}[A-Z]?$/i.test(t.str) || DOOR_WIDTHS.has(t.str))
    .map((t) => ({ code: t.str, at: centre(t), width: DOOR_WIDTHS.has(t.str) ? +t.str / 1000 : null }));
  const windows = lines.filter((t) => /^W\d{1,3}[A-Z]?$/i.test(t.str)).map((t) => ({ code: t.str, at: centre(t) }));
  return { rooms, doors, windows, scale: readScale(lines.map((l) => l.str).join('\n'), pageMm) };
}

/** Scale stated on the sheet, with warnings when it cannot be trusted. */
export function readScale(text, pageMm) {
  const found = S.parseScaleText(text);
  // Australian title blocks often write only "1:100 @ A3".
  const at = [...text.matchAll(/\b1\s*:\s*(20|25|50|75|100|125|150|200|250|500)\b\s*(?:@|at|on)\s*(A[0-4])\b/gi)];
  const scales = [...found.scales];
  for (const m of at) if (!scales.some((s) => s.label === `1:${m[1]}`)) scales.push({ label: `1:${m[1]}`, mPerPt: S.fromRatio(+m[1]), count: 1 });
  const warnings = [];
  if (found.notToScale) warnings.push('The sheet says "not to scale". Set the scale from a known dimension.');
  if (scales.length > 1) warnings.push(`The sheet states more than one scale (${scales.map((s) => s.label).join(', ')}). Check which one this drawing uses.`);
  const paper = text.match(/(?:@|\bon|\bat|sheet size:?)\s*(A[0-4])\b/i);
  if (paper && pageMm) {
    const want = PAPER[paper[1].toUpperCase()], got = Math.max(...pageMm);
    if (Math.abs(got - want) / want > 0.03) warnings.push(`The sheet says ${paper[1].toUpperCase()} but this PDF page is a different size, so the stated scale is wrong here. Set it from a known dimension.`);
  }
  return { scales, warnings, best: scales[0] || null };
}
