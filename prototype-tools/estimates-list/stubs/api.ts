import { SAMPLE_EST, MATERIALS } from './variation-sample';
// Stand-in for the app's api client in the mock-up: GET /estimates answers with sample rows; nothing is sent anywhere.
// Sample business only — clients, addresses and amounts are made up. Dates are worked out from today so "2h ago" etc. read right.
const DAY = 86400000;
const at = (daysAgo: number, hour = 10) => { const d = new Date(Date.now() - daysAgo * DAY); d.setHours(hour, 0, 0, 0); if (daysAgo >= 0 && d.getTime() > Date.now()) d.setTime(Date.now() - 2 * 3600000); return d.toISOString(); };
const due = (inDays: number) => at(-inDays, 9);
const addr = (address: string, suburb: string, postcode: string) => ({ address, suburb, state: 'VIC', postcode });
let n = 0;
const row = (num: string, clientName: string, status: string, total: number, estimate_type: string, ja: any, extra: any = {}) =>
  ({ id: `est-${++n}`, estimate_number: num, clientName, status, total, estimate_type, jobAddressDetails: ja, customer_id: `c-${n}`, createdAt: at(30), updatedAt: at(20), events: [], followups: [], ...extra });

const ROWS = [
  row('EST-0088', 'Priya Shah', 'draft', 4820.5, 'Residential Interior', addr('12 Rose Street', 'Northcote', '3070'), { updatedAt: at(0, 8) }),
  row('EST-0087', 'Daniel Moore', 'sent', 9650, 'Residential Exterior', addr('4 Banksia Court', 'Ivanhoe', '3079'), { sent_at: at(1), updatedAt: at(1), view_count: 0 }),
  row('EST-0086', 'Emma Clarke', 'viewed', 14380, 'Residential Full Repaint', addr('27 Fellows Street', 'Kew', '3101'), { sent_at: at(2), last_viewed_at: at(0, 7), view_count: 3, updatedAt: at(2) }),
  row('EST-0085', 'Harbour Dental', 'sent', 22740, 'Commercial Interior', addr('210 Swan Street', 'Richmond', '3121'), { sent_at: at(9), updatedAt: at(9), view_count: 1, last_viewed_at: at(8), jobTag: 'Surgery fit-out', followups: [{ id: 'f1', note: 'Call about the start date', due_at: due(-2), done: false }] }),
  row('EST-0084', 'Sam Taylor', 'accepted', 5926.84, 'Residential Interior', addr('14 Elm Street', 'Fairfield', '3078'), { sent_at: at(14), accepted_at: at(11), updatedAt: at(11), events: [{ type: 'invoiced', invoice_number: 'INV-0051' }] }),
  row('EST-0083', 'Jo Rossi', 'accepted', 5027.51, 'Residential Interior', addr('9 Lower Plenty Road', 'Heidelberg', '3084'), { sent_at: at(24), accepted_at: at(19), updatedAt: at(4), signer_name: 'Jo Rossi', variations: { count: 2, amount: 2100.45 } }),
  row('EST-0082', 'Alex Nguyen', 'viewed', 3480, 'Residential Interior', addr('63 Thompsons Road', 'Bulleen', '3105'), { sent_at: at(3), last_viewed_at: at(2), view_count: 1, updatedAt: at(3), followups: [{ id: 'f2', note: 'Check they got the colours', due_at: due(0), done: false }] }),
  row('EST-0081', 'Mark Evans', 'declined', 8900, 'Residential Exterior', addr('18 Grandview Grove', 'Rosanna', '3084'), { sent_at: at(12), declined_at: at(6), decline_reason: 'Went with a cheaper quote', updatedAt: at(6) }),
  row('EST-0080', 'Northside Body Corporate', 'on_hold', 31500, 'Commercial Exterior', addr('455 High Street', 'Preston', '3072'), { sent_at: at(40), on_hold_at: at(27), updatedAt: at(27), jobTag: 'Stairwells and doors' }),
  row('EST-0079', 'Grace Lee', 'draft', 18600, 'Residential Full Repaint', addr('3 Maltravers Road', 'Eaglemont', '3084'), { updatedAt: at(4) }),
  row('EST-0078', 'Tom Becker', 'accepted', 7350, 'Residential Interior', addr('21 Como Street', 'Alphington', '3078'), { sent_at: at(45), accepted_at: at(39), updatedAt: at(33), events: [{ type: 'invoiced', invoice_number: 'INV-0047' }, { type: 'invoiced', invoice_number: 'INV-0049' }], variations: { count: 2, amount: 1240 } }),
  row('EST-0077', 'Olivia Martin', 'sent', 2950, 'Residential Interior', addr('88 Hutton Street', 'Thornbury', '3071'), { sent_at: at(3), updatedAt: at(3), view_count: 0 }),
  row('EST-0076', 'Chris Walker', 'viewed', 12750, 'Residential Exterior', addr('6 Para Road', 'Montmorency', '3094'), { sent_at: at(11), last_viewed_at: at(8), view_count: 2, updatedAt: at(11) }),
  row('EST-0075', 'Bright Kids Childcare', 'declined', 16400, 'Commercial Interior', addr('120 Broadway', 'Reservoir', '3073'), { sent_at: at(50), declined_at: at(41), updatedAt: at(41) }),
  row('EST-0074', 'Hannah Wright', 'accepted', 9980, 'Residential Exterior', addr('15 Civic Drive', 'Greensborough', '3088'), { sent_at: at(30), accepted_at: at(26), updatedAt: at(26), events: [{ type: 'invoiced', invoice_number: 'INV-0050' }] }),
  row('EST-0073', 'Ben Hughes', 'draft', 4100, 'Residential Interior', addr('2 Somers Avenue', 'Macleod', '3085'), { updatedAt: at(1, 16), events: [{ type: 'send_failed', error: 'mailbox not found' }] }),
  row('EST-0072', 'Lisa Park', 'sent', 6720, 'Residential Interior', addr('40 Darebin Road', 'Northcote', '3070'), { sent_at: at(5), updatedAt: at(5), view_count: 1, last_viewed_at: at(4) }),
];


// ---- invoices (sample)
const inv = (num: string, clientName: string, status: string, total: number, extra: any = {}) => ({ id: `inv-${num}`, invoice_number: num, clientName, status, total, amount_paid: 0, customer_id: `ci-${num}`, issue_date: (extra.sent_at || at(20)), createdAt: (extra.sent_at || at(20)), payments: [], ...extra });
const INVOICES = [
  inv('INV-0058', 'Priya Shah', 'draft', 1446.15, { from_acceptance: true, milestone_pct: 30, accepted_at: at(1), estimate_number: 'EST-0088', issue_date: at(1), createdAt: at(1) }),
  inv('INV-0057', 'Emma Clarke', 'sent', 4314, { sent_at: at(4), due_date: due(3).slice(0, 10), view_count: 0, estimate_number: 'EST-0086' }),
  inv('INV-0056', 'Harbour Dental', 'viewed', 6822, { sent_at: at(6), due_date: due(8).slice(0, 10), view_count: 2, last_viewed_at: at(1), project_name: 'Surgery fit-out' }),
  inv('INV-0055', 'Daniel Moore', 'sent', 2895, { sent_at: at(19), due_date: due(-5).slice(0, 10), view_count: 1, last_viewed_at: at(15) }),
  inv('INV-0054', 'Jo Rossi', 'partial', 11200, { sent_at: at(16), due_date: due(2).slice(0, 10), amount_paid: 5600, payments: [{ amount: 5600, method: 'Bank transfer', at: at(9) }], view_count: 3, last_viewed_at: at(9) }),
  inv('INV-0053', 'Sam Taylor', 'paid', 5926.84, { sent_at: at(12), due_date: due(-2).slice(0, 10), amount_paid: 5926.84, paid_at: at(5), payments: [{ amount: 5926.84, method: 'Bank transfer', at: at(5) }] }),
  inv('INV-0052', 'Northside Body Corporate', 'viewed', 9450, { sent_at: at(26), due_date: due(-12).slice(0, 10), view_count: 4, last_viewed_at: at(13) }),
  inv('INV-0051', 'Tom Becker', 'paid', 1240, { sent_at: at(20), due_date: due(-6).slice(0, 10), amount_paid: 1240, paid_at: at(11), payments: [{ amount: 1240, method: 'Card (in person)', at: at(11) }] }),
  inv('INV-0050', 'Hannah Wright', 'paid', 9980, { sent_at: at(28), due_date: due(-14).slice(0, 10), amount_paid: 9980, paid_at: at(18), payments: [{ amount: 2994, method: 'Bank transfer', at: at(27) }, { amount: 6986, method: 'Bank transfer', at: at(18) }] }),
  inv('INV-0049', 'Grace Lee', 'sent', 5580, { sent_at: at(2), due_date: due(12).slice(0, 10), view_count: 0 }),
  inv('INV-0048', 'Bright Kids Childcare', 'credited', 3200, { sent_at: at(40), due_date: due(-26).slice(0, 10), amount_credited: 3200 }),
  inv('INV-0047', 'Lisa Park', 'paid', 6720, { sent_at: at(45), due_date: due(-31).slice(0, 10), amount_paid: 6720, paid_at: at(38), payments: [{ amount: 6720, method: 'Bank transfer', at: at(38) }] }),
];

// ---- live projects (sample) and crew
const EMPLOYEES = [{ id: 'e1', name: 'Chris Doyle' }, { id: 'e2', name: 'Priya Nand' }, { id: 'e3', name: 'Jordan Kim' }, { id: 'e4', name: 'Sam Okafor' }];
const job = (id: string, name: string, status: string, client: string, address: string, m: any, extra: any = {}) => ({ id, name, status, client_snapshot: { name: client, address }, estimate_type: 'Residential Interior', assigned_employee_ids: [], created_at: at(30), accepted_at: at(25), margin: m, ...extra });
const mg = (rev: number, estCost: number, actual: number, invoiced = 0, paid = 0) => ({ estimated_revenue: rev, quoted_revenue: rev, estimated_cost: estCost, actual_cost: actual, invoiced, invoice_paid: paid, raised_invoice_count: invoiced > 0 ? 1 : 0, invoice_count: invoiced > 0 ? 1 : 0, revenue_to_date: invoiced, projected_profit: rev - Math.max(estCost, actual) });
const BOARD = { columns: {
  quoted: [
    job('p1', '12 Rose St · Interior', 'quoted', 'Priya Shah', 'Northcote VIC 3070', mg(4820.5, 2650, 0), { start_date: due(6).slice(0, 10), accepted_at: at(1), estimate_number: 'EST-0088' }),
    job('p2', 'Grandview Grove · Exterior', 'quoted', 'Mark Evans', 'Rosanna VIC 3084', mg(8900, 5100, 0), { accepted_at: at(9), estimate_type: 'Residential Exterior' }),
  ],
  in_progress: [
    job('p3', 'Surgery fit-out', 'in_progress', 'Harbour Dental', 'Richmond VIC 3121', mg(22740, 13200, 9800, 6822, 0), { start_date: at(8).slice(0, 10), target_end_date: due(9).slice(0, 10), assigned_employee_ids: ['e1', 'e2', 'e3'], estimate_type: 'Commercial Interior' }),
    job('p4', '27 Fellows St · Full repaint', 'in_progress', 'Emma Clarke', 'Kew VIC 3101', mg(14380, 8000, 8650, 4314, 0), { start_date: at(12).slice(0, 10), target_end_date: due(-2).slice(0, 10), assigned_employee_ids: ['e4'], estimate_type: 'Residential Full Repaint' }),
    job('p5', '9 Lower Plenty Rd · Exterior', 'in_progress', 'Jo Rossi', 'Heidelberg VIC 3084', mg(11200, 6400, 3100, 5600, 5600), { start_date: at(3).slice(0, 10), target_end_date: due(7).slice(0, 10), assigned_employee_ids: [], estimate_type: 'Residential Exterior' }),
  ],
  on_hold: [
    job('p6', 'Stairwells and doors', 'on_hold', 'Northside Body Corporate', 'Preston VIC 3072', mg(31500, 19000, 4200, 9450, 0), { on_hold_at: at(10), on_hold_reason: 'Waiting on strata approval', assigned_employee_ids: ['e1', 'e3'], estimate_type: 'Commercial Exterior' }),
  ],
  done: [
    job('p7', '3 Maltravers Rd · Full repaint', 'done', 'Grace Lee', 'Eaglemont VIC 3084', mg(18600, 10400, 10050, 0, 0), { start_date: at(24).slice(0, 10), completed_date: at(3).slice(0, 10), target_end_date: at(4).slice(0, 10), assigned_employee_ids: ['e2', 'e4'] }),
  ],
  invoiced: [
    job('p8', '14 Elm St · Interior', 'invoiced', 'Sam Taylor', 'Fairfield VIC 3078', mg(5926.84, 3300, 3180, 5926.84, 5926.84), { start_date: at(15).slice(0, 10), completed_date: at(8).slice(0, 10), target_end_date: at(8).slice(0, 10), assigned_employee_ids: ['e4'] }),
    job('p9', '15 Civic Dr · Exterior', 'invoiced', 'Hannah Wright', 'Greensborough VIC 3088', mg(9980, 5600, 6100, 9980, 2994), { start_date: at(30).slice(0, 10), completed_date: at(19).slice(0, 10), target_end_date: at(20).slice(0, 10), assigned_employee_ids: ['e1', 'e2'], estimate_type: 'Residential Exterior' }),
    job('p10', '40 Darebin Rd · Interior', 'invoiced', 'Lisa Park', 'Northcote VIC 3070', mg(6720, 3900, 3700, 6720, 6720), { start_date: at(52).slice(0, 10), completed_date: at(44).slice(0, 10), retired: true, assigned_employee_ids: ['e3'] }),
  ],
} };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const yearly = (year: number) => {
  const now = new Date(); const last = year < now.getFullYear() ? 11 : now.getMonth();
  const base = year < now.getFullYear() ? [21, 26, 31, 28, 22, 17, 15, 19, 27, 34, 38, 30] : [24, 29, 36, 33, 25, 19, 18, 23, 31, 41, 45, 37];
  const income = MONTHS.map((_, i) => (i <= last ? base[i] * 1000 + (i * 437) % 900 : 0));
  const expenses = income.map((v, i) => Math.round(v * (0.56 + ((i * 7) % 9) / 100)));
  const profit = income.map((v, i) => v - expenses[i]);
  const ti = income.reduce((a, v) => a + v, 0), tp = profit.reduce((a, v) => a + v, 0);
  return { year, months: MONTHS, income, expenses, profit, totals: { income: ti, profit: tp, margin_pct: Math.round((tp / ti) * 100), jobs_done: year < now.getFullYear() ? 41 : 47 } };
};

// ---- CRM clients (sample)
const cl = (id: string, name: string, suburb: string, phone: string, email: string, st: any, extra: any = {}) => ({ id, name, kind: 'owner', suburb, phone, email, tags: [], stats: { chips: [], flags: [], ...st }, ...extra });
const touch = (kind: string, text: string, daysAgo: number, dir = 'out') => ({ kind, text, at: at(daysAgo, 11), dir });
const CLIENTS = [
  cl('c1', 'Priya Shah', 'Northcote', '0412 555 101', 'priya.shah@example.com', { segment: 'quoting', lifetime: 0, owed: 0, last_touch: touch('email_sent', 'Estimate emailed', 0), chips: [{ text: 'EST-0088', tone: 'accent' }] }),
  cl('c2', 'Harbour Dental', 'Richmond', '03 9555 2100', 'office@example.com', { segment: 'active', lifetime: 22740, owed: 6822, overdue: 0, last_touch: touch('invoice', 'Invoice INV-0056 sent', 6), next_action: { kind: 'followup', text: 'Call about the start date', at: due(-2) }, worst: 'red', flags: [{ text: 'Follow-up 2 days late', tone: 'red' }], chips: [{ text: 'Surgery fit-out', tone: 'accent' }, { text: 'INV-0056', tone: 'amber' }] }, { company: 'Harbour Dental Group' }),
  cl('c3', 'Emma Clarke', 'Kew', '0413 555 202', 'emma.c@example.com', { segment: 'active', lifetime: 14380, owed: 4314, last_touch: touch('sms', 'SMS to client', 1), chips: [{ text: 'EST-0086', tone: 'accent' }] }),
  cl('c4', 'Daniel Moore', 'Ivanhoe', '0414 555 303', 'dmoore@example.com', { segment: 'owes', lifetime: 9650, owed: 2895, overdue: 1, worst: 'red', last_touch: touch('email', 'Email to client', 3), flags: [{ text: 'INV-0055 · 5 days overdue', tone: 'red' }], chips: [{ text: 'INV-0055', tone: 'red' }] }),
  cl('c5', 'Jo Rossi', 'Heidelberg', '0415 555 404', 'jo.rossi@example.com', { segment: 'active', lifetime: 11200, owed: 5600, last_touch: touch('payment', 'Paid $5,600.00', 9, 'in'), chips: [{ text: 'Job in progress', tone: 'accent' }] }),
  cl('c6', 'Sam Taylor', 'Fairfield', '0416 555 505', 'sam.t@example.com', { segment: 'past', lifetime: 5926.84, owed: 0, last_touch: touch('payment', 'Paid $5,926.84', 5, 'in') }),
  cl('c7', 'Northside Body Corporate', 'Preston', '03 9555 7700', 'strata@example.com', { segment: 'owes', lifetime: 31500, owed: 9450, overdue: 1, worst: 'amber', last_touch: touch('call', 'Call · left a message', 2), next_action: { kind: 'reminder', text: 'Chase strata approval', at: due(2) }, flags: [{ text: 'INV-0052 · 12 days overdue', tone: 'red' }], chips: [{ text: 'On hold', tone: 'amber' }] }, { company: 'Northside Strata' }),
  cl('c8', 'Grace Lee', 'Eaglemont', '0417 555 606', 'grace.lee@example.com', { segment: 'active', lifetime: 18600, owed: 5580, last_touch: touch('invoice', 'Invoice INV-0049 sent', 2), chips: [{ text: 'Done · invoiced', tone: 'green' }] }),
  cl('c9', 'Mark Evans', 'Rosanna', '0418 555 707', '', { segment: 'past', lifetime: 0, owed: 0, last_touch: touch('quote', 'Estimate declined', 5, 'in') }),
  cl('c10', 'Olivia Martin', 'Thornbury', '0419 555 808', 'olivia.m@example.com', { segment: 'quoting', lifetime: 0, owed: 0, last_touch: touch('email_sent', 'Estimate emailed', 2), next_action: { kind: 'automation', text: 'Quote sent, not opened', at: due(1), automated: true }, chips: [{ text: 'EST-0077', tone: 'accent' }] }),
  cl('c11', 'Lisa Park', 'Northcote', '0420 555 909', 'lisa.park@example.com', { segment: 'past', lifetime: 6720, owed: 0, last_touch: touch('payment', 'Paid $6,720.00', 38, 'in') }),
  cl('c12', 'Alex Nguyen', 'Bulleen', '0421 555 010', 'alex.n@example.com', { segment: 'lead', lifetime: 0, owed: 0, last_touch: touch('note', 'Site visit booked', 1) }),
];
const CRM_SUMMARY = { clients: 12, new_leads: 1, open_leads: 1, unread: 0, open_quotes: 27980.5, open_count: 3, owed: 34661, overdue_count: 2, stale_leads: 0, added_30d: 4 };
const ok = (data: any, headers: any = {}) => Promise.resolve({ data, headers, status: 200 });
const api: any = {
  get: (url: string) => {
    const over = (globalThis as any).__get?.(url); if (over !== undefined) return ok(over);  // a preview's own answers first
    if (url === '/estimates') return ok(ROWS, { 'x-archived-count': '4' });
    // the quote builder (variations preview): one sample accepted quote for any id
    if (/^\/estimates\/[^/?]+$/.test(url)) return ok(JSON.parse(JSON.stringify(SAMPLE_EST)));
    if (/^\/estimates\/[^/?]+\/photos\/storage$/.test(url)) return ok(null);
    if (url === '/materials') return ok(MATERIALS);
    if (url === '/library/tasks') return ok({ tasks: [] });
    if (url === '/admin/profile') return ok({ materials: { default_markup_pct: 0 } });
    if (url.startsWith('/estimates?status=archived') || url.startsWith('/invoices?status=archived')) return ok([]);
    if (url === '/invoices') return ok(INVOICES);
    if (url === '/projects/board') return ok(BOARD);
    if (url === '/employees') return ok(EMPLOYEES);
    if (url.startsWith('/crm/summary')) return ok(CRM_SUMMARY);
    if (url.startsWith('/customers?')) return ok(CLIENTS);
    if (url.startsWith('/projects/stats/yearly') && (globalThis as any).__yearly) return ok((globalThis as any).__yearly(Number((url.split('year=')[1] || '').slice(0, 4))));
    if (url.startsWith('/projects/stats/yearly')) return ok(yearly(Number((url.split('year=')[1] || '').slice(0, 4)) || new Date().getFullYear()));
    return ok(url.includes('plan') ? {} : []);
  },
  post: (u: string, body: any) => { const o = (globalThis as any).__post?.(u, body); return o !== undefined ? (o instanceof Promise ? o : ok(o)) : ok({}); }, patch: () => ok({}), put: (_u: string, body: any) => ok(body || {}),
  delete: (u: string) => { const o = (globalThis as any).__delete?.(u); return o !== undefined ? ok(o) : ok({}); },
  defaults: { headers: { common: {} } }, interceptors: { request: { use: () => 0 }, response: { use: () => 0 } },
};
export { api };
export default api;
