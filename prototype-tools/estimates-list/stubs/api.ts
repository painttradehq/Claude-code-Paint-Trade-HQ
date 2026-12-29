// Stand-in for the app's api client in the mock-up: GET /estimates answers with sample rows; nothing is sent anywhere.
// Sample business only — clients, addresses and amounts are made up. Dates are worked out from today so "2h ago" etc. read right.
const DAY = 86400000;
const at = (daysAgo: number, hour = 10) => { const d = new Date(Date.now() - daysAgo * DAY); d.setHours(hour, 0, 0, 0); if (d.getTime() > Date.now()) d.setTime(Date.now() - 2 * 3600000); return d.toISOString(); };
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
  row('EST-0083', 'Jo Rossi', 'accepted', 11200, 'Residential Exterior', addr('9 Lower Plenty Road', 'Heidelberg', '3084'), { sent_at: at(22), accepted_at: at(19), updatedAt: at(19), signer_name: 'Jo Rossi' }),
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

const ok = (data: any, headers: any = {}) => Promise.resolve({ data, headers, status: 200 });
const api: any = {
  get: (url: string) => (url === '/estimates' ? ok(ROWS, { 'x-archived-count': '4' }) : url.startsWith('/estimates?status=archived') ? ok([]) : ok(url.includes('plan') ? {} : [])),
  post: () => ok({}), patch: () => ok({}), put: () => ok({}), delete: () => ok({}),
  defaults: { headers: { common: {} } }, interceptors: { request: { use: () => 0 }, response: { use: () => 0 } },
};
export { api };
export default api;
