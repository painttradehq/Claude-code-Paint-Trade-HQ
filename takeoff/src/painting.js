// Rooms and openings to painting quantities, then to a draft estimate. Pure: this is the part Paint Trade HQ would reuse.
import G from '../vendor/open-takeoff/geometry.cjs';

export const SURFACES = [
  { id: 'walls', label: 'Walls', unit: 'm²' },
  { id: 'ceiling', label: 'Ceilings', unit: 'm²' },
  { id: 'skirting', label: 'Skirting', unit: 'm' },
  { id: 'cornice', label: 'Cornice', unit: 'm' },
  { id: 'doors', label: 'Doors', unit: 'ea' },
  { id: 'windows', label: 'Windows', unit: 'ea' },
];

// Sizes are starting assumptions for the estimator to confirm. Rates start empty on purpose: a price is never invented.
export const newProject = () => ({
  name: '', scales: {}, rooms: [], openings: [],
  settings: { height: null, deduct: true, doorW: 0.82, doorH: 2.04, winW: 1.5, winH: 1.2, gst: 10, markup: 0 },
  rates: Object.fromEntries(SURFACES.map((s) => [s.id, null])),
});

const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const gapTo = (p, pts) => (G.pointInPolygon(p, pts) ? 0 : G.distanceToPath(p, pts, true));

/** Rooms an opening belongs to: a door touches up to two, a window one. */
export function roomsFor(project, o) {
  const s = project.scales[o.page]; if (!s) return [];
  return project.rooms.filter((r) => r.page === o.page).map((r) => ({ r, d: gapTo(o.at, r.pts) * s.mPerPt }))
    .filter((q) => q.d <= 0.8).sort((a, b) => a.d - b.d).slice(0, o.kind === 'door' ? 2 : 1).map((q) => q.r.id);
}

export function roomQuantities(project, room) {
  const s = project.scales[room.page], k = s ? s.mPerPt : null;
  const height = room.height || project.settings.height;
  if (!k) return null;
  const c = project.settings;
  const floor = G.polygonArea(room.pts) * k * k, perimeter = G.polylineLength(room.pts, true) * k;
  const mine = project.openings.filter((o) => roomsFor(project, o).includes(room.id));
  const doors = mine.filter((o) => o.kind === 'door'), windows = mine.filter((o) => o.kind === 'window');
  const doorRun = doors.reduce((t, o) => t + (o.width || c.doorW), 0);
  const cut = c.deduct ? doorRun * c.doorH + windows.length * c.winW * c.winH : 0;
  const on = (id) => room.skip?.[id] !== true;
  return {
    floor, perimeter, height, openingsDeducted: cut, doorsTouching: doors.length, windowsTouching: windows.length,
    walls: !on('walls') ? 0 : height ? Math.max(0, perimeter * height - cut) : null,
    ceiling: on('ceiling') ? floor : 0,
    skirting: on('skirting') ? Math.max(0, perimeter - doorRun) : 0,
    cornice: on('cornice') ? perimeter : 0,
  };
}

export function estimate(project) {
  const rooms = project.rooms.map((r) => ({ id: r.id, name: r.name, page: r.page, checked: !!r.checked, q: roomQuantities(project, r) }));
  const sum = (id) => rooms.reduce((t, r) => t + (r.q?.[id] || 0), 0);
  const qty = {
    walls: sum('walls'), ceiling: sum('ceiling'), skirting: sum('skirting'), cornice: sum('cornice'),
    doors: project.openings.filter((o) => o.kind === 'door').length, windows: project.openings.filter((o) => o.kind === 'window').length,
  };
  const lines = SURFACES.map((s) => {
    const rate = project.rates[s.id], q = r2(qty[s.id]);
    return { ...s, qty: q, rate: rate ?? null, total: rate == null ? null : r2(q * rate) };
  });
  const subtotal = r2(lines.reduce((t, l) => t + (l.total || 0), 0));
  const markup = r2((subtotal * (project.settings.markup || 0)) / 100);
  const gst = r2(((subtotal + markup) * (project.settings.gst || 0)) / 100);
  const todo = [];
  const pages = new Set([...project.rooms, ...project.openings].map((x) => x.page));
  for (const p of pages) if (!project.scales[p]?.confirmed) todo.push(`Confirm the scale on page ${p}.`);
  if (!project.rooms.length) todo.push('Add at least one room.');
  const noHeight = rooms.filter((r) => r.q && r.q.walls === null).length;
  if (noHeight) todo.push(`Enter a ceiling height (${noHeight} room${noHeight > 1 ? 's' : ''} without one, so their walls are not counted).`);
  const open = rooms.filter((r) => !r.checked).length;
  if (open) todo.push(`Check ${open} room${open > 1 ? 's' : ''} against the drawing.`);
  const unpriced = lines.filter((l) => l.qty > 0 && l.rate == null);
  if (unpriced.length) todo.push(`Enter a rate for: ${unpriced.map((l) => l.label.toLowerCase()).join(', ')}.`);
  return { rooms, lines, subtotal, markup, gst, total: r2(subtotal + markup + gst), todo, ready: todo.length === 0 };
}

/** The hand-over format for Paint Trade HQ. Bump schema when its shape changes. */
export function exportJson(project) {
  const e = estimate(project);
  return {
    schema: 'paint-takeoff/1', status: e.ready ? 'checked' : 'draft', name: project.name, currency: 'AUD', outstanding: e.todo,
    scales: project.scales, assumptions: project.settings,
    rooms: e.rooms.map(({ q, ...r }) => ({ ...r, quantities: q && Object.fromEntries(Object.entries(q).map(([k, v]) => [k, typeof v === 'number' ? r2(v) : v])) })),
    lines: e.lines.map(({ id, label, unit, qty, rate, total }) => ({ surface: id, label, unit, qty, rate, total })),
    subtotal: e.subtotal, markup: e.markup, gst: e.gst, total: e.total,
  };
}

export function exportCsv(project) {
  const e = estimate(project);
  // A leading apostrophe stops spreadsheets running drawing text as a formula.
  const f = (v) => { let s = v == null ? '' : typeof v === 'number' ? String(r2(v)) : String(v); if (typeof v === 'string' && /^[=+\-@]/.test(s)) s = "'" + s; return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const rows = [['Status', e.ready ? 'Checked' : 'DRAFT'], ...e.todo.map((t) => ['To do', t]), [],
    ['Room', 'Floor m²', 'Perimeter m', 'Height m', 'Walls m²', 'Ceiling m²', 'Skirting m', 'Cornice m', 'Checked'],
    ...e.rooms.map((r) => [r.name, r.q?.floor, r.q?.perimeter, r.q?.height, r.q?.walls, r.q?.ceiling, r.q?.skirting, r.q?.cornice, r.checked ? 'yes' : 'no']), [],
    ['Item', 'Quantity', 'Unit', 'Rate', 'Total'], ...e.lines.map((l) => [l.label, l.qty, l.unit, l.rate, l.total]),
    ['Subtotal', '', '', '', e.subtotal], ['Markup', '', '', '', e.markup], ['GST', '', '', '', e.gst], ['Total', '', '', '', e.total]];
  return '\ufeff' + rows.map((r) => r.map(f).join(',')).join('\r\n') + '\r\n';
}
