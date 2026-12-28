// Round 64 item 4 — the one money formatter and the one date family for the whole frontend.
//   money(1234.5)            → $1,234.56 style (always two decimals; "—" when there is no number)
//   fmtDate('2026-10-04')    → 4 Oct 2026
//   fmtDay('2026-10-04')     → 4 Oct
//   fmtWeekday('2026-10-04') → Sat 4 Oct
// Date-only strings are read as local calendar days; datetimes without a zone are read as UTC (how the backend stores them).
export type DateInput = string | number | Date | null | undefined;

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const parseDate = (v: DateInput): Date | null => {
  if (v === null || v === undefined || v === '') return null;
  if (v instanceof Date) return Number.isNaN(+v) ? null : v;
  if (typeof v === 'number') return new Date(v);
  const s = String(v).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(`${s}T00:00:00`);
  const naive = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(s);
  const d = new Date(naive ? `${s.replace(' ', 'T')}Z` : s);
  return Number.isNaN(+d) ? null : d;
};

export const money = (v?: number | string | null): string => {
  const n = typeof v === 'string' ? Number(v) : v;
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  const r = Math.round(n * 100) / 100;
  // Fix Round J B-039 — a loss reads "-$595.19", never "$-595.19"
  return (r < 0 ? '-$' : '$') + Math.abs(r).toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const fallback = (v: DateInput, empty: string) => (v === null || v === undefined || v === '' ? empty : String(v));

export const fmtDate = (v: DateInput, empty = '—'): string => { const d = parseDate(v); return d ? `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}` : fallback(v, empty); };
export const fmtDay = (v: DateInput, empty = '—'): string => { const d = parseDate(v); return d ? `${d.getDate()} ${MON[d.getMonth()]}` : fallback(v, empty); };
export const fmtWeekday = (v: DateInput, empty = '—'): string => { const d = parseDate(v); return d ? `${DOW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}` : fallback(v, empty); };
