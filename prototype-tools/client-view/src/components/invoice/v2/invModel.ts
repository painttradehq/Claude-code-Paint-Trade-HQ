// SHIM: only what InvoiceDoc imports from invModel.ts, each line copied unchanged.
export { C, FONT } from '../../calendar/categories';
export const GREEN = '#2E7D4F';
export const UNITS = [['each', 'ea'], ['m2', 'm²'], ['lineal', 'lm'], ['hour', 'hr'], ['day', 'day'], ['job', 'job']] as const;
export const ul = (u: string) => (UNITS.find((x) => x[0] === u) || ['', u])[1];
