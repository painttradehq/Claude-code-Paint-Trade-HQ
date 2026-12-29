// A sample accepted quote with two approved variations, in the shape GET /estimates/{id} returns (v2 lines, variation_block from the server).
// Figures follow Josh's EST-0039 picture of 12 Dec: quote $5,027.51 incl. GST, variations + $2,100.45, total now $7,127.96.
// The variations name "Living & dining", an area the quote doesn't have, so today they sit under Whole job — as in his picture.
const daysAgo = (d: number) => new Date(Date.now() - d * 86400000).toISOString();
const L = (id: string, area_id: string, order: number, name: string, unit: string, qty: number, rate: number, hours: number, extra: any = {}) =>
  ({ id, area_id, order, kind: 'custom', category: 'labour', name, unit, qty, qty_auto: false, rate, hours, notes: '', note_show_on_quote: false, optional: false, ...extra });
const A = (id: string, name: string, order: number, w: number, l: number, h: number) => ({ id, name, order, width: w, length: l, height: h, notes: '', note_show_on_quote: false, side: 'interior' });
const P1 = { product_id: 'm-walls', colour: 'Natural White', paint: { mode: 'manual', litres: 0 } };
const P2 = { product_id: 'm-ceil', colour: 'Ceiling White', paint: { mode: 'manual', litres: 0 } };
const P3 = { product_id: 'm-trim', colour: 'Natural White', paint: { mode: 'manual', litres: 0 } };
const lit = (p: any, l: number) => ({ ...p, paint: { mode: 'manual', litres: l } });

export const MATERIALS = [
  { id: 'm-walls', brand: 'Dulux', name: 'Wash&Wear Low Sheen', material: 'Acrylic', category: 'Walls', sheen: 'Low sheen', coverage_sqm_per_l: 16, is_curated: true, sizes: [{ size_label: '4L', size_liters: 4, cost_price: 96.5 }, { size_label: '10L', size_liters: 10, cost_price: 198 }] },
  { id: 'm-ceil', brand: 'Dulux', name: 'Ceiling White Flat', material: 'Acrylic', category: 'Ceilings', sheen: 'Flat', coverage_sqm_per_l: 16, is_curated: true, sizes: [{ size_label: '4L', size_liters: 4, cost_price: 72 }, { size_label: '10L', size_liters: 10, cost_price: 149 }] },
  { id: 'm-trim', brand: 'Dulux', name: 'Aquanamel Semi Gloss', material: 'Water-based enamel', category: 'Trims', sheen: 'Semi gloss', coverage_sqm_per_l: 14, is_curated: true, sizes: [{ size_label: '1L', size_liters: 1, cost_price: 38 }, { size_label: '4L', size_liters: 4, cost_price: 118 }] },
];

const areas = [A('a1', 'Living', 0, 5.2, 4.1, 2.7), A('a2', 'Kitchen & meals', 1, 4.6, 4.0, 2.7), A('a3', 'Bedrooms', 2, 7.8, 4.3, 2.6), A('a4', 'Site & setup', 3, 0, 0, 0)];
const lines = [
  L('l1', 'a1', 0, 'Walls — two coats', 'm2', 60.5, 14.5, 9.5, lit(P1, 8)),
  L('l2', 'a1', 1, 'Ceiling — two coats', 'm2', 21.3, 12, 3.5, lit(P2, 3)),
  L('l3', 'a1', 2, 'Skirting and architraves — two coats', 'lineal', 28, 9.5, 3, lit(P3, 1.5)),
  L('l4', 'a2', 0, 'Walls — two coats', 'm2', 48.2, 14.5, 7.5, lit(P1, 6.5)),
  L('l5', 'a2', 1, 'Ceiling — two coats', 'm2', 18.6, 12, 3, lit(P2, 2.5)),
  L('l6', 'a2', 2, 'Doors and frames — two coats', 'each', 3, 95, 4.5, lit(P3, 1.5)),
  L('l7', 'a3', 0, 'Walls — two coats', 'm2', 92.4, 14.5, 14, lit(P1, 12)),
  L('l8', 'a3', 1, 'Ceilings — two coats', 'm2', 33.5, 12, 5.5, lit(P2, 4.5)),
  L('l9', 'a4', 0, 'Protection, set-up and clean-up', 'job', 1, 222.71, 3),
];

const V = (id: string, title: string, price: number, at: number, ls: [string, number, string, number][], extra: any = {}) => {
  const gst = Math.round(price * 10) / 100;
  return { id, project_id: 'p-sample', title, area: 'Living & dining', area_id: null, approved_by: 'Jo Rossi', approved_at: daysAgo(at), price, gst, amount: Math.round((price + gst) * 100) / 100, lines: ls.map(([name, qty, unit, rate]) => ({ name, qty, unit, rate, amount: Math.round(qty * rate * 100) / 100 })), ...extra };
};
const items = [
  V('v1', 'Feature wall — colour change and an extra coat', 640, 9, [['Feature wall — extra coat', 14.4, 'm2', 18], ['Colour change sealer', 14.4, 'm2', 12.5], ['Cutting in to the new colour', 2, 'hour', 100.4]], { description: 'The client chose a darker feature colour after the first coat. One sealer coat and one extra top coat on the north wall.' }),
  V('v2', 'Water-damaged ceiling — repair and repaint', 1269.5, 4, [
    ['Remove loose paint and stains', 3, 'hour', 85], ['Stain-block primer', 12.5, 'm2', 9.5], ['Patch plaster — small holes', 6, 'each', 24], ['Patch plaster — cracked cornice', 4.2, 'lineal', 32],
    ['Sand and dust down', 2, 'hour', 85], ['Ceiling — two coats', 12.5, 'm2', 12], ['Cornice — two coats', 15.6, 'lineal', 8.5], ['Mould wash', 1, 'job', 62.95], ['Extra drop sheets and masking', 1, 'job', 101.8],
  ]),
];
const prices = items.reduce((t, v) => t + v.price, 0), gst = items.reduce((t, v) => t + v.gst, 0), amount = items.reduce((t, v) => t + v.amount, 0);

export const SAMPLE_EST = {
  id: 'est-sample', _id: 'est-sample', estimate_number: 'EST-0083', status: 'accepted', estimate_type: 'Residential Interior', folder_v2: true,
  clientName: 'Jo Rossi', clientEmail: 'jo.rossi@example.com', clientPhone: '0415 555 404', clientAddress: '9 Lower Plenty Road, Heidelberg VIC 3084', customer_id: 'c5',
  jobAddressDetails: { address: '9 Lower Plenty Road', suburb: 'Heidelberg', state: 'VIC', postcode: '3084' },
  est_duration: '6 days', start_date: daysAgo(-3).slice(0, 10), createdAt: daysAgo(26), updatedAt: daysAgo(4), sent_at: daysAgo(24), accepted_at: daysAgo(19), signer_name: 'Jo Rossi',
  tax: { enabled: true, rate: 10, label: 'GST', inclusive: false }, discount: { enabled: false }, paint_charge: false,
  areas, lines, photos: [], events: [{ type: 'sent', at: daysAgo(24) }, { type: 'accepted', at: daysAgo(19) }], project_id: 'p-sample',
  payment_plan: { stages: [{ label: 'Deposit', pct: 20 }, { label: 'Progress', pct: 40 }, { label: 'Balance', pct: 40 }] },
  variation_block: { count: items.length, prices: Math.round(prices * 100) / 100, gst: Math.round(gst * 100) / 100, amount: Math.round(amount * 100) / 100, accepted_total: 5027.51, total_now: Math.round((5027.51 + amount) * 100) / 100, gst_on_top: true, tax_label: 'GST', tax_rate: 10, project_id: 'p-sample', items },
};
