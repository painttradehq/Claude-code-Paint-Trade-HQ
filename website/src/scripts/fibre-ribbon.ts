/**
 * The home page's moving ribbon (Josh, 22 Dec 2026): one big purple ribbon drawn on a canvas that sits behind
 * the hero, the "Works with" strip and "Sound familiar?". It enters at the top right, sweeps through the
 * centre and curves back out to the left. Its body is made of fine strands in bundles, like muscle fibre,
 * with light pulses running along some of them. It runs unbroken the whole way (no twist, 22 Dec), rolls gently
 * so the light moves along it, responds to the scroll, and leans a little toward the pointer.
 *
 * - Purple shades only, from the brand palette.
 * - Under reduced motion it draws one still frame and never animates.
 * - It pauses when its sections are off screen or the tab is hidden.
 * - It drops to a lighter version if frames run slow.
 * - It fades softly away from behind the headings passed in as `clear`, wherever they have scrolled to, so the
 *   words always read.
 * - Until the first frame is drawn, the old CSS ribbon behind it stays visible (also the fallback without JS).
 */

type Rgb = [number, number, number];

/** 25 Dec 2026 (Josh): in 'words' mode the strands are tiny words naming what the app does, running along the
 * ribbon like a ticker. Taken from the Features page's modules and highlights only, so the ribbon never claims
 * more than the site already does. */
const WORDS = [
  'ESTIMATING', 'QUOTES', 'E-SIGNATURE', 'OPTIONAL EXTRAS', 'PRICE LIBRARY', 'PROJECTS', 'VARIATIONS', 'PHOTOS',
  'COMPLETION REPORTS', 'TIME CLOCK', 'GPS SIGN-IN', 'TIMESHEETS', 'PAYROLL EXPORT', 'DAILY REPORTS', 'INVOICING',
  'DEPOSITS', 'PROGRESS INVOICES', 'CALENDAR', 'REMINDERS', 'EMPLOYEES', 'ONBOARDING', 'CONTRACTS', 'PERFORMANCE',
  'EQUIPMENT', 'TRAINING', 'CREW APP', 'CRM', 'LEADS', 'LUCY', 'FILES', 'DASHBOARD',
];
export type Strands = 'lines' | 'words';

const hex = (h: string): Rgb => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/** A palette as 64 precomputed rgb() strings, looked up by brightness 0..1. */
function palette(stops: string[]): (x: number) => string {
  const rgb = stops.map(hex);
  const lut: string[] = [];
  for (let i = 0; i < 64; i++) {
    const x = (i / 63) * (rgb.length - 1);
    const a = Math.floor(x);
    const b = Math.min(rgb.length - 1, a + 1);
    const f = x - a;
    const c = rgb[a].map((v, k) => Math.round(v + (rgb[b][k] - v) * f));
    lut.push(`rgb(${c[0]},${c[1]},${c[2]})`);
  }
  return (x: number) => lut[Math.max(0, Math.min(63, Math.round(x * 63)))];
}

const FRONT = palette(['#140e2c', '#241b48', '#34295e', '#4b3e86', '#6b5bb5', '#8a79d6', '#b7a8ea', '#e6dffa', '#ffffff']);
const BACK = palette(['#0e0920', '#1f183d', '#2f2560', '#4b3e86', '#5c4c9e', '#8a5fb8', '#b7a8ea']);
const LIGHT_FRONT = palette(['#4b3e86', '#6b5bb5', '#9a8cd8', '#cfc3f3', '#efe9ff', '#ffffff']);
const LIGHT_BACK = palette(['#34295e', '#5c4c9e', '#8a79d6', '#b7a8ea', '#e6dffa']);
const DARK_FRONT = palette(['#0e0920', '#1f183d', '#34295e', '#5c4c9e', '#8a79d6', '#cfc3f3']);
const DARK_BACK = palette(['#0a0718', '#140e2c', '#241b48', '#4b3e86', '#8a5fb8']);

interface Band {
  off: number; // distance from the main spine, in ribbon widths
  offTaper: number;
  width: number; // in ribbon widths
  taper: number; // how much narrower it gets toward the left end
  turns: number; // light waves along its length (the ribbon rolls gently; it never twists edge-on)
  phase: number;
  spin: number; // twist speed
  fibres: number; // share of the full fibre count
  front: (x: number) => string;
  back: (x: number) => string;
  bright: number;
  alpha: number;
  step: number; // spine samples per quad step (1 = every sample)
  end: number; // where along the main ribbon it thins out to nothing (1 = runs the whole way)
  offRight?: number; // its distance on the 'right' path, where it sits on the inside of the bend
}

const BANDS: Band[] = [
  { off: -0.62, offTaper: 0.78, width: 0.14, taper: 0.2, turns: 1.4, phase: 3.1, spin: 0.7, fibres: 0.12, front: DARK_FRONT, back: DARK_BACK, bright: 0.05, alpha: 0.95, step: 2, end: 1, offRight: -0.34 },
  { off: 0.66, offTaper: 0.7, width: 0.32, taper: 0.35, turns: 1.05, phase: 1.7, spin: 0.55, fibres: 0.34, front: LIGHT_FRONT, back: LIGHT_BACK, bright: 0.05, alpha: 0.92, step: 2, end: 1 },
  { off: 0, offTaper: 0, width: 1, taper: 0.58, turns: 0.85, phase: 0, spin: 0.42, fibres: 1, front: FRONT, back: BACK, bright: 0, alpha: 1, step: 1, end: 1 },
];

/** Deterministic random numbers, so the fibres look the same on every visit. */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Fibre { k: number; kind: 0 | 1 | 2 | 3; a: number; w: number; f: number; om: number; ph: number; dash: number; spd: number }

function makeFibres(count: number, seed: number): Fibre[] {
  const r = rng(seed);
  const bundle = 6;
  const out: Fibre[] = [];
  for (let i = 0; i < count; i++) {
    const k = -1 + (2 * (i + 0.5)) / count;
    const b = Math.floor(i / bundle);
    const bc = -1 + (2 * (b * bundle + bundle / 2)) / count;
    const x = r();
    // 0 light strand, 1 dark strand, 2 bundle edge, 3 light pulse
    const kind: Fibre['kind'] = i % bundle === 0 ? 2 : i % 4 === 1 ? 3 : x < 0.5 ? 0 : 1;
    out.push({
      k: bc + (k - bc) * 0.8,
      kind,
      a: 0.08 + r() * 0.2,
      w: 0.5 + r() * 0.8,
      f: 4 + r() * 9,
      om: 0.4 + r() * 0.9,
      ph: r() * Math.PI * 2,
      dash: 10 + r() * 18,
      spd: 40 + r() * 50,
    });
  }
  return out;
}

type Pose = [number, number][];

/** The two paths Josh is choosing between (22 Dec): 'left' enters top right, sweeps to the centre and curves out to
 * the left edge; 'right' enters top right, sweeps to the centre and curves back out to the bottom right. */
export type Shape = 'left' | 'right';

/** Where the ribbon runs, as fractions of the canvas: at the top of the page, and once "Sound familiar?" is in view. */
function poses(portrait: boolean, shape: Shape): { top: Pose; low: Pose } {
  if (shape === 'right') {
    return portrait
      ? {
          // points on a wide half-ellipse, so the bend is gentle enough for the inner ribbon not to fold
          top: [[0.86, 0.0], [0.57, 0.26], [0.5, 0.56], [0.57, 0.86], [0.82, 1.1], [1.1, 1.16]],
          low: [[1.03, 0.02], [0.77, 0.29], [0.7, 0.6], [0.77, 0.91], [0.99, 1.16], [1.24, 1.22]],
        }
      : {
          top: [[0.93, -0.16], [0.7, 0.13], [0.64, 0.46], [0.7, 0.79], [0.89, 1.06], [1.12, 1.12]],
          low: [[1.05, -0.16], [0.82, 0.15], [0.76, 0.5], [0.82, 0.85], [1.01, 1.13], [1.24, 1.2]],
        };
  }
  return portrait
    ? {
        top: [[1.3, -0.06], [0.96, 0.2], [0.76, 0.44], [0.5, 0.6], [0.12, 0.57], [-0.4, 0.4]],
        low: [[1.25, 0.02], [0.98, 0.3], [0.86, 0.6], [0.6, 0.9], [0.2, 1.04], [-0.32, 0.98]],
      }
    : {
        top: [[1.1, -0.2], [0.87, 0.14], [0.66, 0.5], [0.42, 0.7], [0.14, 0.66], [-0.22, 0.46]],
        low: [[1.12, -0.12], [0.95, 0.24], [0.8, 0.6], [0.56, 0.94], [0.24, 1.04], [-0.2, 0.96]],
      };
}

/** One clock drives all of the ribbon's own motion (drift, twist, fibre ripple, pulses). 22 Dec: Josh asked for half speed. */
const SPEED = 0.5;

/** 25 Dec (Josh): "make the movement softer". The drift, the roll, the word ticker, the pointer lean and the scroll
 * response are all gentler; the colours keep the same range (the shade is read from the roll as a fraction of ROLL). */
const DRIFT = 0.6; // share of the earlier drift
const ROLL = 0.38; // the face's roll, in radians (was 0.6)
const SOFT = 0.7; // share of the earlier roll and ticker speeds
/** 29 Dec (Josh, after go-live): the ribbon's own movement (drift and roll) 34% slower, the words 20% slower.
 * Scroll and pointer responses are unchanged. */
const BODY_PACE = 0.66;
const WORD_PACE = 0.8;
/** 25 Dec (Josh): the words 25% smaller (and their rows closer, so it keeps the fibre look); 29 Dec: 40% smaller
 * again (0.75 × 0.6 = 0.45 of the first size). */
const WORD_SIZE = 0.45;
/** Words smaller than this (CSS px) are not drawn; below it a word is too small to show as anything. */
const MIN_WORD_PX = 2.2;

const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export function startRibbon(stage: HTMLElement, canvas: HTMLCanvasElement, watch: HTMLElement[], until: HTMLElement, clear: HTMLElement[] = [], shape: Shape = 'left', strands: Strands = 'lines') {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  // 29 Dec: the ribbon's smooth shading is drawn on its own canvas underneath at lower resolution (a gradient looks
  // the same either way), and the sharp parts (words, seams, edges) on the main canvas at the screen's full
  // resolution. That keeps text crisp and leaves the device enough time per frame.
  const bodyCanvas = document.createElement('canvas');
  bodyCanvas.setAttribute('aria-hidden', 'true');
  // set its placement here: the page's scoped styles only reach elements written in the page itself
  Object.assign(bodyCanvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block', transition: 'opacity 200ms linear' });
  canvas.before(bodyCanvas);
  const bctx = bodyCanvas.getContext('2d');
  if (!bctx) { bodyCanvas.remove(); return; }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0, H = 0, dpr = 1, bdpr = 1, portrait = false, wMax = 0;
  let downgraded = false;
  let M = 160; // spine samples
  let fibreScale = 1;
  let fibres: Fibre[][] = [];
  let X = new Float32Array(0), Y = new Float32Array(0), NX = new Float32Array(0), NY = new Float32Array(0);

  // words mode: each word drawn once (light and dark) and stamped along lanes that run the ribbon's length
  let F0 = 24; // sprite font size, in sprite pixels: set from the on-screen size so small words stay crisp
  interface Sprite { c: HTMLCanvasElement; w: number; h: number }
  interface Lane { k: number; speed: number; phase: number; order: number[]; dark: boolean; a: number; cycle: number }
  let spritesLight: Sprite[] = [], spritesDark: Sprite[] = [];
  let lanes: Lane[][] = [];
  const makeSprites = (color: string): Sprite[] => WORDS.map((word) => {
    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    if (!g) return { c, w: 1, h: 1 };
    const font = `600 ${F0}px Inter, system-ui, sans-serif`;
    const track = 0.14 * F0;
    g.font = font;
    let tw = track * (word.length - 1);
    for (const ch of word) tw += g.measureText(ch).width;
    c.width = Math.ceil(tw + 4); c.height = Math.ceil(F0 * 1.3);
    g.font = font; g.fillStyle = color; g.textBaseline = 'middle';
    let x = 2;
    for (const ch of word) { g.fillText(ch, x, c.height / 2); x += g.measureText(ch).width + track; }
    return { c, w: c.width, h: c.height };
  });
  const buildSprites = () => { spritesLight = makeSprites('#ffffff'); spritesDark = makeSprites('#140e2c'); };

  const build = () => {
    const small = W < 700;
    const base = Math.round((small ? 46 : 84) * fibreScale);
    fibres = BANDS.map((b, i) => makeFibres(Math.max(6, Math.round(base * b.fibres)), 17 + i * 101));
    X = new Float32Array(M); Y = new Float32Array(M); NX = new Float32Array(M); NY = new Float32Array(M);
    if (strands === 'words') {
      // lane pitch from the font size at the ribbon's widest (the same size whatever the device)
      const font = (small ? 8.5 : 10) * WORD_SIZE;
      const pitch = font / 0.7;
      // draw each word at about its real on-screen pixel size, not shrunk from a big stamp (shrinking makes it crunchy)
      const f0 = Math.max(10, Math.min(28, Math.round(font * dpr * 1.4)));
      if (f0 !== F0 || !spritesLight.length) { F0 = f0; buildSprites(); }
      lanes = BANDS.map((b, bi) => {
        const r = rng(311 + bi * 53);
        const n = Math.max(1, Math.round((wMax * b.width * 0.92) / pitch));
        const nominal = (font / F0) * ((wMax * b.width * 0.92) / n / pitch);
        return Array.from({ length: n }, (_, i) => {
          const order = WORDS.map((_, wi) => wi);
          for (let a = order.length - 1; a > 0; a--) { const z = Math.floor(r() * (a + 1)); [order[a], order[z]] = [order[z], order[a]]; }
          return {
            k: n === 1 ? 0 : (-1 + (2 * (i + 0.5)) / n) * 0.9,
            speed: (16 + r() * 22) * SOFT * WORD_PACE,
            phase: r() * 4000,
            order,
            dark: i % 3 === 2,
            a: 0.5 + r() * 0.35,
            cycle: 0,
          } as Lane;
        }).map((ln) => {
          // one full pass of the lane's words at its nominal size, so the train wraps where nobody sees it
          ln.cycle = ln.order.reduce((sum, wi) => sum + (spritesLight[wi]?.w ?? F0 * 6) * nominal + F0 * 0.9 * nominal, 0);
          return ln;
        });
      });
    }
  };

  const resize = () => {
    const r = stage.getBoundingClientRect();
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    const screen = Math.min(window.devicePixelRatio || 1, 2);
    dpr = Math.max(1, screen * (downgraded ? 0.75 : 1));
    bdpr = Math.max(0.75, screen * (downgraded ? 0.4 : 0.5));
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    bodyCanvas.width = Math.round(W * bdpr); bodyCanvas.height = Math.round(H * bdpr);
    portrait = W / H < 0.85;
    wMax = portrait ? Math.min(W * 0.58, H * 0.3) : Math.min(H * 0.4, W * 0.24);
    build();
  };

  // scroll progress: 0 at the top, 1 when the end of "Sound familiar?" reaches the bottom of the screen
  const progress = () => {
    const r = until.getBoundingClientRect();
    const total = window.scrollY + r.bottom - window.innerHeight;
    return total > 0 ? clamp01(window.scrollY / total) : 0;
  };

  let pSm = progress();
  const lean = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', (e) => {
      lean.tx = (e.clientX / window.innerWidth) * 2 - 1;
      lean.ty = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
  }

  const spine = (t: number, p: number) => {
    const { top, low } = poses(portrait, shape);
    const e = smooth(p);
    const pts: [number, number][] = top.map(([x, y], i) => {
      const [lx, ly] = low[i];
      // each point drifts on its own slow loop
      const wx = Math.sin(t * (0.5 + i * 0.07) * SOFT * BODY_PACE + i * 1.9) * 0.035 * DRIFT;
      const wy = Math.cos(t * (0.42 + i * 0.09) * SOFT * BODY_PACE + i * 2.3) * 0.045 * DRIFT;
      const mid = i === 2 || i === 3 ? 1 : 0.35;
      return [
        (x + (lx - x) * e + wx + lean.x * 0.017 * mid) * W,
        (y + (ly - y) * e + wy + lean.y * 0.018 * mid) * H,
      ];
    });
    // Catmull-Rom through the points, ends repeated
    const P = [pts[0], ...pts, pts[pts.length - 1]];
    const segs = pts.length - 1;
    for (let j = 0; j < M; j++) {
      const u = (j / (M - 1)) * segs;
      const s = Math.min(segs - 1, Math.floor(u));
      const f = u - s;
      const [p0, p1, p2, p3] = [P[s], P[s + 1], P[s + 2], P[s + 3]];
      const f2 = f * f, f3 = f2 * f;
      X[j] = 0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * f + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * f2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * f3);
      Y[j] = 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * f + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * f2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * f3);
    }
    for (let j = 0; j < M; j++) {
      const a = Math.max(0, j - 1), b = Math.min(M - 1, j + 1);
      const tx = X[b] - X[a], ty = Y[b] - Y[a];
      const l = Math.hypot(tx, ty) || 1;
      NX[j] = -ty / l; NY[j] = tx / l;
    }
  };

  const AX = new Float32Array(400), AY = new Float32Array(400), BX = new Float32Array(400), BY = new Float32Array(400);
  const CX = new Float32Array(400), CY = new Float32Array(400), HW = new Float32Array(400), TH = new Float32Array(400);

  const LX = new Float32Array(200), LY = new Float32Array(200), LL = new Float32Array(200), LH = new Float32Array(200);
  const drawWords = (bi: number, alpha: number, J: number, t: number) => {
    const ls = lanes[bi];
    if (!ls || !ls.length || !spritesLight.length) return;
    const n = ls.length;
    // faint seams between the lanes keep the fibre look
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = 'rgba(14,9,32,0.16)';
    for (let i = 1; i < n; i++) {
      const k = (ls[i - 1].k + ls[i].k) / 2;
      ctx.beginPath();
      for (let j = 0; j < J; j += 2) {
        const x = CX[j] + NX[j] * HW[j] * k, y = CY[j] + NY[j] * HW[j] * k;
        if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    for (const ln of ls) {
      // the lane's path, how far along it each point is, and how wide the ribbon is there
      let cnt = 0, len = 0;
      for (let j = 0; j < J; j += 2) {
        const x = CX[j] + NX[j] * HW[j] * ln.k, y = CY[j] + NY[j] * HW[j] * ln.k;
        if (cnt) len += Math.hypot(x - LX[cnt - 1], y - LY[cnt - 1]);
        LX[cnt] = x; LY[cnt] = y; LL[cnt] = len; LH[cnt] = Math.abs(HW[j]); cnt++;
      }
      if (cnt < 2 || len < 1) continue;
      const find = (d: number) => {
        if (d <= 0) return 0;
        let lo = 0, hi = cnt - 1;
        while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (LL[mid] <= d) lo = mid; else hi = mid; }
        return lo;
      };
      const scaleAt = (i: number) => ((LH[i] * 2 * 0.92) / n) * 0.7 / F0;
      const sprites = ln.dark ? spritesDark : spritesLight;
      ctx.globalAlpha = alpha * ln.a * (ln.dark ? 0.75 : 1);
      let d = -((t * ln.speed + ln.phase) % Math.max(1, ln.cycle));
      for (let idx = 0; d < len && idx < 600; idx++) {
        const sp = sprites[ln.order[idx % ln.order.length]];
        const i0 = find(d);
        const sc0 = scaleAt(i0);
        const half = (sp.w * sc0) / 2;
        const m = d + half;
        if (m > 0 && m < len && sc0 * F0 >= MIN_WORD_PX) {
          const i = Math.min(cnt - 2, find(m));
          const f = Math.max(0, Math.min(1, (m - LL[i]) / Math.max(1e-3, LL[i + 1] - LL[i])));
          const x = LX[i] + (LX[i + 1] - LX[i]) * f, y = LY[i] + (LY[i + 1] - LY[i]) * f;
          if (x < -half - 4 || x > W + half + 4 || y < -half - 4 || y > H + half + 4) { d += sp.w * sc0 + F0 * 0.9 * sc0; continue; }
          let ang = Math.atan2(LY[i + 1] - LY[i], LX[i + 1] - LX[i]);
          if (Math.cos(ang) < 0) ang += Math.PI; // keep every word the right way up
          const sc = scaleAt(i);
          const c = Math.cos(ang) * sc, sn = Math.sin(ang) * sc;
          ctx.setTransform(dpr * c, dpr * sn, -dpr * sn, dpr * c, dpr * x, dpr * y);
          ctx.drawImage(sp.c, -sp.w / 2, -sp.h / 2);
        }
        d += sp.w * sc0 + F0 * 0.9 * sc0;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    ctx.globalAlpha = alpha;
  };

  const drawBand = (band: Band, fs: Fibre[], t: number, p: number, bi: number) => {
    for (let j = 0; j < M; j++) {
      const s = j / (M - 1);
      const off = (shape === 'right' && band.offRight !== undefined ? band.offRight : band.off) * wMax * (1 - band.offTaper * s);
      const fade = band.end >= 1 ? 1 : 1 - smooth(clamp01((s - (band.end - 0.2)) / 0.2));
      const w = wMax * band.width * (1 - Math.min(0.85, band.taper * (portrait ? 1.22 : 1)) * s) * fade;
      // 22 Dec (Josh): no twist. The face rolls a little either way (never edge-on), so every ribbon keeps its
      // width the whole way through; the roll moves the light along it, and scrolling moves the roll too.
      const th = ROLL * Math.sin(band.phase + Math.PI * 2 * band.turns * s - t * band.spin * SOFT * BODY_PACE - p * Math.PI * 2.2);
      const hw = (w / 2) * Math.cos(th);
      const fold = w * 0.09 * Math.sin(th);
      const cx = X[j] + NX[j] * (off + fold), cy = Y[j] + NY[j] * (off + fold);
      CX[j] = cx; CY[j] = cy; HW[j] = hw; TH[j] = th;
      AX[j] = cx + NX[j] * hw; AY[j] = cy + NY[j] * hw;
      BX[j] = cx - NX[j] * hw; BY[j] = cy - NY[j] * hw;
    }
    const J = band.end >= 1 ? M : Math.min(M, Math.ceil((M - 1) * band.end) + 1);
    ctx.globalAlpha = band.alpha;
    bctx.globalAlpha = band.alpha;
    // the body: overlapping slices, each lit by how its face turns to the light (on the lower-resolution canvas)
    const st = band.step;
    for (let j = 0; j + st < J; j += st) {
      const e = Math.min(J - 1, j + st * 2);
      const m = j + st;
      const th = TH[m];
      if (Math.abs(HW[m]) < 0.4) continue;
      const front = Math.cos(th) >= 0;
      const pal = front ? band.front : band.back;
      // the roll is small, so it is stretched here to swing the shade from deep purple to lavender
      const r = th / ROLL; // -1..1, so the shade still swings deep purple to lavender with a smaller roll
      const b = 0.44 + 0.3 * Math.sin(r * 1.02 + 0.15) + band.bright;
      const g = bctx.createLinearGradient(AX[m], AY[m], BX[m], BY[m]);
      const h = Math.max(0.1, Math.min(0.9, 0.5 + 0.36 * Math.sin(r * 0.9 + 0.4)));
      g.addColorStop(0, pal(b - 0.3));
      g.addColorStop(h, pal(b + 0.3));
      g.addColorStop(1, pal(b - 0.12));
      bctx.fillStyle = g;
      bctx.beginPath();
      bctx.moveTo(AX[j], AY[j]); bctx.lineTo(AX[e], AY[e]); bctx.lineTo(BX[e], BY[e]); bctx.lineTo(BX[j], BY[j]);
      bctx.closePath();
      bctx.fill();
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // the strands: words running along it, or fine fibres
    if (strands === 'words') drawWords(bi, band.alpha, J, t);
    const fstep = 2;
    for (const fb of strands === 'words' ? [] : fs) {
      ctx.beginPath();
      for (let j = 0; j < J; j += fstep) {
        const s = j / (M - 1);
        const k = fb.k + 0.022 * Math.sin(s * fb.f + t * fb.om + fb.ph);
        const x = CX[j] + NX[j] * HW[j] * k, y = CY[j] + NY[j] * HW[j] * k;
        if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      if (fb.kind === 3) {
        ctx.setLineDash([2.5, fb.dash]);
        ctx.lineDashOffset = -t * fb.spd;
        ctx.strokeStyle = `rgba(255,255,255,${(0.3 + fb.a).toFixed(3)})`;
        ctx.lineWidth = fb.w + 0.5;
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (fb.kind === 2) {
        ctx.strokeStyle = 'rgba(14,9,32,0.34)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else {
        ctx.strokeStyle = fb.kind === 0 ? `rgba(255,255,255,${fb.a.toFixed(3)})` : `rgba(20,14,44,${fb.a.toFixed(3)})`;
        ctx.lineWidth = fb.w;
        ctx.stroke();
      }
    }
    // the two edges: a bright lip on one side, a shaded one on the other
    ctx.beginPath();
    for (let j = 0; j < J; j += 2) { if (j === 0) ctx.moveTo(AX[j], AY[j]); else ctx.lineTo(AX[j], AY[j]); }
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.beginPath();
    for (let j = 0; j < J; j += 2) { if (j === 0) ctx.moveTo(BX[j], BY[j]); else ctx.lineTo(BX[j], BY[j]); }
    ctx.strokeStyle = 'rgba(14,9,32,0.3)'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.globalAlpha = 1;
    bctx.globalAlpha = 1;
  };

  // a soft gap in the ribbon behind each heading: overlapping round fades along the heading's width
  const clearBehind = () => {
    if (!clear.length) return;
    const sr = stage.getBoundingClientRect();
    for (const c of [ctx, bctx]) {
    c.save();
    c.globalCompositeOperation = 'destination-out';
    for (const el of clear) {
      const r = el.getBoundingClientRect();
      const x0 = r.left - sr.left, y0 = r.top - sr.top;
      if (y0 > H + 80 || y0 + r.height < -80) continue;
      const rad = r.height * 0.62 + 46;
      const cy = y0 + r.height / 2;
      const n = Math.max(1, Math.ceil(r.width / (rad * 0.7)));
      for (let i = 0; i <= n; i++) {
        const cx = x0 + (r.width * i) / n;
        const g = c.createRadialGradient(cx, cy, 0, cx, cy, rad);
        g.addColorStop(0, 'rgba(0,0,0,0.5)');
        g.addColorStop(0.55, 'rgba(0,0,0,0.38)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
      }
    }
    c.restore();
    }
  };

  let ema = 0, frames = 0;
  const draw = (now: number) => {
    const t0 = performance.now();
    const t = reduced ? 2.4 : (now / 1000) * SPEED;
    if (!reduced) {
      pSm += (progress() - pSm) * 0.07;
      lean.x += (lean.tx - lean.x) * 0.025;
      lean.y += (lean.ty - lean.y) * 0.025;
    }
    const p = reduced ? 0 : pSm;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    bctx.setTransform(bdpr, 0, 0, bdpr, 0, 0);
    bctx.clearRect(0, 0, W, H);
    spine(t, p);
    BANDS.forEach((b, i) => drawBand(b, fibres[i], t, p, i));
    clearBehind();
    canvas.style.opacity = bodyCanvas.style.opacity = String(1 - 0.32 * smooth(p));
    stage.classList.add('is-live');
    // if frames are really slow, lighten the drawing a little: fewer spine points and three-quarter resolution
    // (never half: that is what made it look blurry). Words keep the size Josh chose.
    const dt = performance.now() - t0;
    ema = frames ? ema * 0.9 + dt * 0.1 : dt;
    if (!downgraded && ++frames > 60 && ema > 20) {
      downgraded = true;
      fibreScale = 0.6; M = 112;
      resize();
    }
  };

  let running = false, visible = true, raf = 0;
  if (strands === 'words') {
    buildSprites();
    document.fonts?.load(`600 ${F0}px Inter`).then(() => { buildSprites(); build(); if (reduced || !running) draw(performance.now()); }).catch(() => {});
  }
  resize();
  new ResizeObserver(() => { resize(); if (reduced || !running) draw(performance.now()); }).observe(stage);

  if (reduced) { draw(0); return; }

  const loop = (now: number) => { draw(now); raf = requestAnimationFrame(loop); };
  const update = () => {
    const want = visible && !document.hidden;
    if (want && !running) { running = true; raf = requestAnimationFrame(loop); }
    if (!want && running) { running = false; cancelAnimationFrame(raf); }
  };
  const seen = new Set<Element>();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }
    visible = seen.size > 0;
    update();
  });
  watch.forEach((el) => io.observe(el));
  document.addEventListener('visibilitychange', update);
  draw(performance.now());
  update();
}
