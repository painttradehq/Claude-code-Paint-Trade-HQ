// A made-up house with known sizes, drawn 1:100 on A3. Inside dimensions in metres: the tests compare against these.
export const ROOMS = [
  { name: 'BED 1', x: 0, y: 0, w: 4.0, h: 3.6, dims: true }, { name: 'BATH', x: 4.1, y: 0, w: 2.4, h: 3.6 },
  { name: 'BED 2', x: 6.6, y: 0, w: 3.4, h: 3.6, dims: true }, { name: 'HALL', x: 0, y: 3.7, w: 10.0, h: 1.2 },
  { name: 'KITCHEN', x: 0, y: 5.0, w: 10.0, h: 4.5, second: 'LIVING' },
];
const T = 0.1, O = 0.2, X = 60, Y = 60; // inner wall, outer wall, page offset (mm); 1 m = 10 mm
const DOORS = [[1.5, 3.6], [5.0, 3.6], [8.0, 3.6], [4.0, 4.9]]; // gaps of 0.82 in horizontal walls
const WINDOWS = [[1.2, -O, 'W01'], [7.5, -O, 'W02'], [2, 9.5, 'W03'], [7, 9.5, 'W04']];
export const COUNTS = { doors: DOORS.length, windows: WINDOWS.length };
export function planSvg() {
  const m = (v) => v * 10, r = (x, y, w, h, f, e = '') => `<rect x="${X + m(x)}" y="${Y + m(y)}" width="${m(w)}" height="${m(h)}" fill="${f}" ${e}/>`;
  const t = (x, y, s, z = 2.6) => `<text x="${X + m(x)}" y="${Y + m(y)}" font-size="${z}" text-anchor="middle" font-family="Arial">${s}</text>`;
  let s = r(-O, -O, 10 + 2 * O, 9.5 + 2 * O, '#333') + ROOMS.map((q) => r(q.x, q.y, q.w, q.h, '#fff')).join('');
  for (const [x, y] of DOORS) {
    s += r(x, y, 0.82, T, '#fff');
    s += `<path d="M${X + m(x)} ${Y + m(y)} v-8.2 a8.2 8.2 0 0 1 8.2 8.2" fill="none" stroke="#333" stroke-width=".2"/>` + t(x + 0.41, y - 0.15, '820', 1.6);
  }
  for (const [x, y, c] of WINDOWS) s += r(x, y, 1.5, O, '#fff', 'stroke="#333" stroke-width=".2"') + t(x + 0.75, y < 0 ? y - 0.15 : y + 0.5, c, 2);
  for (const q of ROOMS) {
    s += t(q.x + q.w * (q.second ? 0.25 : 0.5), q.y + q.h / 2, q.name);
    if (q.second) s += t(q.x + q.w * 0.75, q.y + q.h / 2, q.second);
    if (q.dims) s += t(q.x + q.w / 2, q.y + q.h / 2 + 0.35, `${q.w.toFixed(1)} x ${q.h.toFixed(1)}`, 2);
  }
  s += r(8.1, 7.6, 1.7, 0.8, '#fff', 'stroke="#555" stroke-width=".2"');
  s += `<text x="250" y="250" font-size="4" font-family="Arial">SAMPLE HOUSE - NOT A REAL JOB</text><text x="250" y="257" font-size="4" font-family="Arial">SCALE 1:100 @ A3</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="420mm" height="297mm" viewBox="0 0 420 297">${s}</svg>`;
}
