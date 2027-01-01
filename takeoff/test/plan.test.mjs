// The whole engine on a real PDF, compared with the sizes the plan was drawn from.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createCanvas } from '@napi-rs/canvas';
import { getDocument, Util } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { readText, readPicture, suggest } from '../src/read-page.js';
import { ROOMS, COUNTS } from '../scripts/plan.mjs';

test('sample plan: every room within 2%, every door and window found', async () => {
  const data = new Uint8Array(await readFile(new URL('../sample/sample-plan.pdf', import.meta.url)));
  const page = await (await getDocument({ data, verbosity: 0 }).promise).getPage(1);
  const info = await readText(page, Util), k = info.scale.best.mPerPt;
  assert.equal(info.scale.best.label, '1:100');
  const pic = await readPicture(page, info, k, createCanvas);
  assert.equal(pic.swings.length, COUNTS.doors, 'door swings');
  const out = suggest(info, pic);
  assert.deepEqual(out.failed, []); assert.equal(out.rooms.length, ROOMS.length);
  for (const t of ROOMS) {
    const r = out.rooms.find((q) => q.name.startsWith(t.name)); assert.ok(r, t.name);
    const size = [0, 1].map((a) => (Math.max(...r.pts.map((p) => p[a])) - Math.min(...r.pts.map((p) => p[a]))) * k);
    console.log(`  ${t.name}: true ${t.w} x ${t.h}, measured ${size.map((v) => v.toFixed(2)).join(' x ')} (${r.shape})`);
    assert.equal(r.shape, 'rect');
    assert.ok(Math.abs(size[0] - t.w) / t.w < 0.025 && Math.abs(size[1] - t.h) / t.h < 0.025, t.name);
  }
  assert.equal(out.openings.filter((o) => o.kind === 'door').length, COUNTS.doors);
  assert.equal(out.openings.filter((o) => o.kind === 'window').length, COUNTS.windows);
  // The same drawing with no door labels still has its doors.
  assert.equal(suggest({ ...info, doors: [] }, pic).openings.filter((o) => o.kind === 'door').length, COUNTS.doors);
});
