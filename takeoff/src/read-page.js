// One PDF page (from pdf.js) to everything the engine suggests. Used by the app and by the tests, so both run the same steps.
import { readPlanText } from './plan-text.js';
import { makeMap } from './detect.js';
import { takeSwings } from './swings.js';
import { autoRooms } from './auto.js';

const TARGET = 0.025, MAX_PX = 14e6; // metres per pixel wanted; pixel limit keeps large sheets usable on a phone

export async function readText(page, Util) {
  const v = page.getViewport({ scale: 1 }), { items } = await page.getTextContent();
  // Blank items can be as wide as the gap between two labels. They are not text and must never reach the eraser.
  const text = items.filter((t) => t.str && t.str.trim()).map((t) => {
    const m = Util.transform(v.transform, t.transform), h = Math.hypot(m[2], m[3]), turned = Math.abs(m[1]) > Math.abs(m[0]);
    return turned ? { str: t.str, x: m[4] - h, y: m[1] < 0 ? m[5] - t.width : m[5], w: h, h: t.width, turned } : { str: t.str, x: m[4], y: m[5] - h, w: t.width, h };
  });
  const k = 25.4 / 72;
  return { items: text, width: v.width, height: v.height, ...readPlanText(text.filter((t) => !t.turned), [v.width * k, v.height * k]) };
}

/** makeCanvas(w, h) returns a canvas. Returns { map, swings, pxPerPt, mPerPt }. */
export async function readPicture(page, info, mPerPt, makeCanvas) {
  const pxPerPt = Math.min(mPerPt / TARGET, Math.sqrt(MAX_PX / (info.width * info.height)));
  const vp = page.getViewport({ scale: pxPerPt }), w = Math.ceil(vp.width), h = Math.ceil(vp.height);
  const canvas = makeCanvas(w, h), c = canvas.getContext('2d', { willReadFrequently: true });
  c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
  await page.render({ canvasContext: c, canvas, viewport: vp }).promise;
  c.fillStyle = '#fff';
  for (const t of info.items) c.fillRect((t.x - 0.5) * pxPerPt, (t.y - 0.5) * pxPerPt, (t.w + 1) * pxPerPt, (t.h * (t.turned ? 1 : 1.25) + 1) * pxPerPt);
  const p = c.getImageData(0, 0, w, h).data, dark = new Uint8Array(w * h);
  for (let i = 0, j = 0; i < dark.length; i++, j += 4) dark[i] = p[j] + p[j + 1] + p[j + 2] < 600 ? 1 : 0;
  const mPerPx = mPerPt / pxPerPt, swings = takeSwings(dark, w, h, mPerPx);
  return { map: makeMap(dark, w, h, mPerPx), swings, pxPerPt, mPerPt };
}

export const suggest = (info, pic) => autoRooms({ text: info, ...pic });
