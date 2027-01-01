// Finds the room around a point on a black-and-white picture of the plan. Pure: no DOM.
// A room is the open space that stays connected after door-sized gaps are treated as closed.
import G from '../vendor/open-takeoff/geometry.cjs';

const MAX_ROOM_M2 = 400;

/** Distance (in px) from every open pixel to the nearest line. dark: Uint8Array, 1 = line. */
export function clearance(dark, w, h) {
  const d = new Float32Array(w * h), D = Math.SQRT2;
  for (let i = 0; i < d.length; i++) d[i] = dark[i] ? 0 : 1e6;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; let v = d[i]; if (!v) continue;
    if (x) v = Math.min(v, d[i - 1] + 1);
    if (y) { v = Math.min(v, d[i - w] + 1); if (x) v = Math.min(v, d[i - w - 1] + D); if (x < w - 1) v = Math.min(v, d[i - w + 1] + D); }
    d[i] = v;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; let v = d[i]; if (!v) continue;
    if (x < w - 1) v = Math.min(v, d[i + 1] + 1);
    if (y < h - 1) { v = Math.min(v, d[i + w] + 1); if (x < w - 1) v = Math.min(v, d[i + w + 1] + D); if (x) v = Math.min(v, d[i + w - 1] + D); }
    d[i] = v;
  }
  return d;
}

export function makeMap(dark, w, h, mPerPx) { return { dark, w, h, mPerPx, clear: clearance(dark, w, h) }; }

/** Returns { pts (px), shape: 'rect'|'traced', region } or { error }. */
export function findRoom(map, at) {
  // 0.48 m closes doors up to 920 wide; the smaller gaps are for WCs and robes too narrow for that.
  let last = 'No open space was found there.';
  for (const gap of [0.48, 0.42, 0.34]) {
    const r = tryRoom(map, at, gap / map.mPerPx);
    if (r.pts) return { ...r, gap };
    last = r.error;
    if (r.leaked) break;
  }
  return { error: last };
}

function tryRoom({ dark, w, h, mPerPx, clear }, at, gap) {
  const ax = Math.round(at[0]), ay = Math.round(at[1]);
  const reach = Math.round(0.9 / mPerPx);
  let seed = -1, best = Infinity;
  for (let y = Math.max(0, ay - reach); y <= Math.min(h - 1, ay + reach); y++)
    for (let x = Math.max(0, ax - reach); x <= Math.min(w - 1, ax + reach); x++) {
      const i = y * w + x, q = (x - ax) ** 2 + (y - ay) ** 2;
      if (clear[i] > gap && q < best && openLine(dark, w, ax, ay, x, y)) { best = q; seed = i; }
    }
  if (seed < 0) return { error: 'The space there is too tight to read. Draw the room by hand.' };

  const mark = new Uint8Array(w * h), limit = MAX_ROOM_M2 / mPerPx ** 2;
  let front = [seed]; mark[seed] = 1;
  const core = [seed];
  while (front.length) {
    const i = front.pop(), x = i % w, y = (i / w) | 0;
    if (x < 2 || y < 2 || x > w - 3 || y > h - 3 || core.length > limit) return { leaked: true, error: 'The outline is open, so the area runs outside the room. Draw it by hand.' };
    for (const j of [i - 1, i + 1, i - w, i + w]) if (!mark[j] && clear[j] > gap) { mark[j] = 1; core.push(j); front.push(j); }
  }
  // Grow back out to the walls.
  let ring = core;
  for (let s = 0; s < Math.ceil(gap) + 1 && ring.length; s++) {
    const next = [];
    for (const i of ring) {
      const x = i % w, y = (i / w) | 0;
      if (x < 1 || y < 1 || x > w - 2 || y > h - 2) continue;
      for (const j of [i - 1, i + 1, i - w, i + w]) if (!mark[j] && !dark[j]) { mark[j] = 1; next.push(j); }
      // Diagonal steps fill square corners, but never slip between two touching wall pixels.
      for (const dx of [-1, 1]) for (const dy of [-w, w]) { const j = i + dx + dy; if (!mark[j] && !dark[j] && !(dark[i + dx] && dark[i + dy])) { mark[j] = 1; next.push(j); } }
    }
    ring = next;
  }
  trimDoorways(mark, w, h, 2 * gap * 0.98);
  const rect = fitRect(mark, w, h);
  if (rect) return { pts: rect, shape: 'rect', region: mark };
  const pts = simplify(trace(mark, w, h), 0.14 / mPerPx);
  return pts.length > 2 ? { pts, shape: 'traced', region: mark } : { error: 'No room outline was found.' };
}

function openLine(dark, w, x0, y0, x1, y1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let k = 0; k <= n; k++) if (dark[Math.round(y0 + ((y1 - y0) * k) / n) * w + Math.round(x0 + ((x1 - x0) * k) / n)]) return false;
  return true;
}

/** Growing back spills a little into each doorway. A doorway is narrower than any room, so strips that narrow are dropped. */
function trimDoorways(mark, w, h, min) {
  const drop = [];
  const run = (start, step, n) => { let from = -1; for (let k = 0; k <= n; k++) { const on = k < n && mark[start + k * step]; if (on && from < 0) from = k; if (!on && from >= 0) { if (k - from < min) for (let q = from; q < k; q++) drop.push(start + q * step); from = -1; } } };
  for (let y = 0; y < h; y++) run(y * w, 1, w);
  for (let x = 0; x < w; x++) run(x, w, h);
  for (const i of drop) mark[i] = 0;
}

/** A clean rectangle when the space is close to one (door swings and fittings nibble at the corners). */
function fitRect(mark, w, h) {
  const cols = new Float64Array(w), rows = new Float64Array(h); let total = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mark[y * w + x]) { cols[x]++; rows[y]++; total++; }
  const span = (a) => { const top = a.reduce((m, v) => Math.max(m, v), 0) * 0.5; let s = 0, e = a.length - 1; while (a[s] < top) s++; while (a[e] < top) e--; return [s, e + 1]; };
  const [x0, x1] = span(cols), [y0, y1] = span(rows); let inside = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) inside += mark[y * w + x];
  if (inside / ((x1 - x0) * (y1 - y0)) < 0.8 || inside / total < 0.94) return null;
  return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
}

/** Outer boundary of the marked cells. */
function trace(mark, w, h) {
  const next = new Map(), key = (x, y) => y * (w + 1) + x;
  const add = (x0, y0, x1, y1) => { const k = key(x0, y0); if (next.has(k)) next.get(k).push([x1, y1]); else next.set(k, [[x1, y1]]); };
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x; if (!mark[i]) continue;
    if (!mark[i - w]) add(x, y, x + 1, y);
    if (!mark[i + 1]) add(x + 1, y, x + 1, y + 1);
    if (!mark[i + w]) add(x + 1, y + 1, x, y + 1);
    if (!mark[i - 1]) add(x, y + 1, x, y);
  }
  let best = [], area = 0;
  for (const k of next.keys()) {
    const loop = []; let p = [k % (w + 1), Math.floor(k / (w + 1))];
    for (;;) { const e = next.get(key(...p)); if (!e || !e.length) break; loop.push(p); p = e.pop(); }
    const a = loop.length > 3 ? G.polygonArea(loop) : 0;
    if (a > area) { area = a; best = loop; }
  }
  return best;
}

function simplify(loop, tol) {
  if (loop.length < 4) return loop;
  let far = 0; loop.forEach((p, i) => { if (G.dist(p, loop[0]) > G.dist(loop[far], loop[0])) far = i; });
  const dp = (a) => {
    let m = 0, k = 0;
    for (let i = 1; i < a.length - 1; i++) { const d = G.pointToSegment(a[i], a[0], a[a.length - 1]); if (d > m) { m = d; k = i; } }
    return m > tol ? [...dp(a.slice(0, k + 1)).slice(0, -1), ...dp(a.slice(k))] : [a[0], a[a.length - 1]];
  };
  return [...dp(loop.slice(0, far + 1)).slice(0, -1), ...dp([...loop.slice(far), loop[0]]).slice(0, -1)];
}
