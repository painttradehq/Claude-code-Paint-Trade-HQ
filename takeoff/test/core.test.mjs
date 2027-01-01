import test from 'node:test';
import assert from 'node:assert/strict';
import { readPlanText, readScale } from '../src/plan-text.js';
import { makeMap, findRoom } from '../src/detect.js';
import { newProject, estimate, roomQuantities, exportJson, exportCsv } from '../src/painting.js';

const close = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);
const T = (str, x, y) => ({ str, x, y, w: str.length * 5, h: 8 });

test('hand-worked room: 4 x 3 x 2.4 with a door and a window', () => {
  const p = newProject();
  p.scales[1] = { mPerPt: 0.01, confirmed: true }; p.settings.height = 2.4;
  p.rooms.push({ id: 'a', name: 'Bed', page: 1, pts: [[0, 0], [400, 0], [400, 300], [0, 300]], checked: true });
  p.openings.push({ id: 'd', kind: 'door', page: 1, at: [200, 0] }, { id: 'w', kind: 'window', page: 1, at: [200, 300] });
  const q = roomQuantities(p, p.rooms[0]);
  close(q.walls, 14 * 2.4 - 0.82 * 2.04 - 1.5 * 1.2); close(q.ceiling, 12); close(q.skirting, 13.18); close(q.cornice, 14);
  let e = estimate(p); assert.equal(e.ready, false); assert.match(e.todo.join(), /rate/);
  Object.assign(p.rates, { walls: 10, ceiling: 10, skirting: 1, cornice: 1, doors: 100, windows: 50 }); p.settings.markup = 10;
  e = estimate(p); assert.equal(e.ready, true);
  const sub = 301.3 + 0 + 120 + 13.18 + 14 + 150;
  close(e.subtotal, sub, 0.1); close(e.total, e.subtotal * 1.1 * 1.1, 0.02);
});
test('a door between two rooms is cut from both but painted once', () => {
  const p = newProject(); p.scales[1] = { mPerPt: 0.01 }; p.settings.height = 2.4;
  p.rooms.push({ id: 'a', page: 1, pts: [[0, 0], [300, 0], [300, 300], [0, 300]] }, { id: 'b', page: 1, pts: [[310, 0], [610, 0], [610, 300], [310, 300]] });
  p.openings.push({ id: 'd', kind: 'door', page: 1, at: [305, 150] });
  const e = estimate(p); assert.equal(e.lines.find((l) => l.id === 'doors').qty, 1);
  assert.deepEqual(e.rooms.map((r) => r.q.doorsTouching), [1, 1]);
});
test('no height means no wall area and a to-do, never a guess', () => {
  const p = newProject(); p.scales[1] = { mPerPt: 0.01 }; p.rooms.push({ id: 'a', page: 1, pts: [[0, 0], [300, 0], [300, 300]] });
  assert.equal(roomQuantities(p, p.rooms[0]).walls, null); assert.match(estimate(p).todo.join(), /ceiling height/);
  assert.equal(exportJson(p).status, 'draft');
});
test('reads Australian plan text', () => {
  const r = readPlanText([T('BED 1', 100, 100), T('3.6 x 4.2', 95, 112), T('820', 50, 50), T('W01', 10, 10), T('SCALE 1:100 @ A3', 300, 300), T('GENERAL NOTES', 300, 20)], [420, 297]);
  assert.deepEqual(r.rooms.map((x) => [x.name, x.printed]), [['BED 1', [3.6, 4.2]]]);
  assert.equal(r.doors[0].width, 0.82); assert.equal(r.windows.length, 1); assert.equal(r.scale.best.label, '1:100'); assert.equal(r.scale.warnings.length, 0);
});
test('warns when an A1 drawing was saved as A3', () => assert.match(readScale('SCALE 1:100 @ A1', [420, 297]).warnings.join(), /different size/));
test('finds an L-shaped room and refuses an open one', () => {
  const w = 300, h = 300, d = new Uint8Array(w * h).fill(1), k = 0.025;
  for (let y = 20; y < 260; y++) for (let x = 20; x < 260; x++) if (x < 140 || y < 140) d[y * w + x] = 0;
  const r = findRoom(makeMap(d, w, h, k), [60, 60]); assert.equal(r.shape, 'traced'); assert.equal(r.pts.length, 6);
  for (let y = 0; y < 300; y++) for (let x = 40; x < 110; x++) d[y * w + x] = 0;
  assert.ok(findRoom(makeMap(d, w, h, k), [60, 60]).error);
});
test('CSV neutralises formulas in room names', () => {
  const p = newProject(); p.scales[1] = { mPerPt: 0.01 }; p.rooms.push({ id: 'a', name: '=1+1', page: 1, pts: [[0, 0], [9, 0], [9, 9]] });
  assert.match(exportCsv(p), /'=1\+1/);
});
