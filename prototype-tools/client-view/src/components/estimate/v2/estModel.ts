// SHIM: only what ClientDoc and PresentationPages import from estModel.ts, each line copied unchanged.
export { C, FONT } from '../../calendar/categories';
export const r2 = (v: number) => Math.round((v + 1e-9) * 100) / 100;
export const isIsoDate = (s?: string) => /^\d{4}-\d{2}-\d{2}/.test((s || '').trim());
export const fmtStart = (s?: string) => { const v = (s || '').trim(); if (!isIsoDate(v)) return v; const d = new Date(`${v.slice(0, 10)}T00:00:00`); return `${d.toLocaleDateString('en-AU', { weekday: 'short' })} ${d.getDate()} ${d.toLocaleDateString('en-AU', { month: 'short', year: 'numeric' })}`; };
