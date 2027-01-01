// Finds door swings (a quarter circle plus the door leaf) and rubs them out, so they are not mistaken for walls.
// Works on the picture, so it does not matter how the drawing program made the arc.
const QUADS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

/** Changes `dark` in place. Returns [{ at, width }] with at = middle of the doorway, in px and metres. */
export function takeSwings(dark, w, h, mPerPx) {
  const r0 = Math.floor(0.58 / mPerPx), r1 = Math.ceil(0.98 / mPerPx), found = [];
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && dark[y * w + x] === 1;
  const near = (x, y) => { x = Math.round(x); y = Math.round(y); return on(x, y) || on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1); };
  const ORDER = [8, 4, 12, 2, 14, 6, 10, 1, 15, 3, 5, 7, 9, 11, 13].map((k) => (k / 16) * (Math.PI / 2));
  for (let cy = 0; cy < h; cy++) for (let cx = 0; cx < w; cx++) {
    if (!dark[cy * w + cx]) continue;
    for (const [sx, sy] of QUADS) for (let r = r0; r <= r1; r++) {
      let hit = 0, miss = 0;
      for (const a of ORDER) { if (near(cx + sx * r * Math.cos(a), cy + sy * r * Math.sin(a))) hit++; else if (++miss > 1) break; }
      if (miss > 1) continue;
      // The space inside a swing is empty. This rejects hatching and solid walls.
      let ink = 0, n = 0;
      for (const f of [0.35, 0.55, 0.75]) for (const a of [0.3, 0.6, 0.9, 1.2]) { n++; if (on(Math.round(cx + sx * r * f * Math.cos(a)), Math.round(cy + sy * r * f * Math.sin(a)))) ink++; }
      if (ink > n * 0.2) continue;
      // Exactly along one of the two straight edges stands the leaf.
      const edge = (ux, uy) => { let d = 0, free = 0, m = 0; for (let t = 4; t < r - 2; t++) { m++; const x = cx + ux * t, y = cy + uy * t; if (near(x, y)) d++; if (!on(x + uy * 5, y + ux * 5) && !on(x - uy * 5, y - ux * 5)) free++; } return { dark: d / m, free: free / m }; };
      const ex = edge(sx, 0), ey = edge(0, sy);
      if (Math.max(ex.dark, ey.dark) < 0.8) continue;
      const leafX = ex.dark >= 0.8 && (ey.dark < 0.8 || ex.free > ey.free);
      found.push({ cx, cy, sx, sy, r, hit, leafX, free: (leafX ? ex : ey).free });
    }
  }
  // Neighbouring pixels find the same door: keep the best of each cluster.
  found.sort((a, b) => b.hit - a.hit || b.free - a.free);
  const keep = [];
  for (const f of found) {
    f.at = f.leafX ? [f.cx, f.cy + (f.sy * f.r) / 2] : [f.cx + (f.sx * f.r) / 2, f.cy];
    if (!keep.some((k) => Math.hypot(k.cx - f.cx, k.cy - f.cy) < r0 * 0.5 && k.sx === f.sx && k.sy === f.sy)) keep.push(f);
  }
  const wipe = (x, y, q) => { for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const X = Math.round(x) + i, Y = Math.round(y) + j; if (X >= 0 && Y >= 0 && X < w && Y < h) dark[Y * w + X] = 0; } };
  for (const f of keep) {
    for (let a = 0.06; a < Math.PI / 2 - 0.06; a += 0.5 / f.r) wipe(f.cx + f.sx * f.r * Math.cos(a), f.cy + f.sy * f.r * Math.sin(a), 2);
    // A leaf lying against a wall is left alone: rubbing it out could open the wall.
    if (f.free > 0.7) for (let t = 4; t <= f.r + 1; t++) wipe(f.cx + (f.leafX ? f.sx * t : 0), f.cy + (f.leafX ? 0 : f.sy * t), 2);
  }
  return keep.map((f) => ({ at: f.at, width: Math.round(f.r * mPerPx * 100) / 100 }));
}
