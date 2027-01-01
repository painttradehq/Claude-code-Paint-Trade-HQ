// Puts the pieces together: text + picture -> suggested rooms and openings for one page.
import G from '../vendor/open-takeoff/geometry.cjs';
import { findRoom } from './detect.js';

/** map is in px; pxPerPt converts. Returns everything in PDF points. */
export function autoRooms({ text, map, swings = [], pxPerPt, mPerPt }) {
  const rooms = [], failed = [];
  const px = (p) => [p[0] * pxPerPt, p[1] * pxPerPt];
  for (const label of text.rooms) {
    const host = rooms.find((r) => G.pointInPolygon(label.at, r.pts));
    if (host) { host.name += ' / ' + label.name; host.printed = null; host.notes.push('Open plan: several room names share this space.'); continue; }
    const f = findRoom(map, px(label.at));
    if (f.error) { failed.push({ name: label.name, reason: f.error }); continue; }
    rooms.push({ name: label.name, pts: f.pts.map((p) => [p[0] / pxPerPt, p[1] / pxPerPt]), printed: label.printed, shape: f.shape, notes: [] });
  }
  for (const r of rooms) {
    if (r.shape === 'traced') r.notes.push('Irregular shape: check every corner.');
    if (r.printed) {
      const box = [0, 1].map((a) => (Math.max(...r.pts.map((p) => p[a])) - Math.min(...r.pts.map((p) => p[a]))) * mPerPt).sort((a, b) => a - b);
      const want = [...r.printed].sort((a, b) => a - b);
      const off = Math.max(...box.map((v, i) => Math.abs(v - want[i]) / want[i]));
      r.match = off <= 0.05;
      r.notes.push(r.match ? `Matches the printed size (${r.printed.join(' × ')} m).` : `Measures ${box.map((v) => v.toFixed(2)).join(' × ')} m but the drawing prints ${r.printed.join(' × ')} m.`);
    }
  }
  const near = (o) => rooms.some((r) => (G.pointInPolygon(o.at, r.pts) ? 0 : G.distanceToPath(o.at, r.pts, true) * mPerPt) <= 0.8);
  // A swing and its label are one door. The swing gives the true position; the label gives the exact width.
  const labels = [...text.doors], doors = swings.map((q) => {
    const at = [q.at[0] / pxPerPt, q.at[1] / pxPerPt];
    let best = -1, d = 0.9 / mPerPt;
    labels.forEach((l, i) => { const e = G.dist(l.at, at); if (e < d) { d = e; best = i; } });
    const l = best >= 0 ? labels.splice(best, 1)[0] : null;
    return { code: l?.code || '', at, width: l?.width || q.width };
  });
  const all = [...[...doors, ...labels].map((d) => ({ ...d, kind: 'door' })), ...text.windows.map((d) => ({ ...d, kind: 'window' }))];
  const openings = all.filter(near);
  return { rooms, openings, failed, ignored: all.length - openings.length };
}
