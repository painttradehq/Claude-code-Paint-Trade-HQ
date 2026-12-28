// Paint Trade HQ — load-test cleanup, signed in as the TS_ test business only.
// Run this only when a live.js run was stopped before its own cleanup finished. It sends no load:
// one person signs in once, then deletes every client and quote whose name starts with "TS_ K6", and nothing else.
// The login comes from the same two environment variables as live.js. Never type a value into this file.
//   PTHQ_TEST_ACCOUNT_USERNAME, PTHQ_TEST_ACCOUNT_PASSWORD
import http from 'k6/http';
import { fail } from 'k6';

const BASE = (__ENV.BASE || 'https://painttradehq.co').replace(/\/+$/, '');
const PREFIX = 'TS_ K6';                                         // only rows whose name starts with this are deleted
// Every route this file calls: POST /api/admin/login (once) · GET /api/admin/profile (once, for the TS_ guard) ·
//   GET /api/customers?q= · GET /api/estimates?q= · PATCH /api/estimates/{id}/status (archived) · DELETE /api/estimates/{id} ·
//   DELETE /api/customers/{id}/hard

export const options = {
  scenarios: { cleanup: { executor: 'shared-iterations', vus: 1, iterations: 1 } },
  setupTimeout: '60s',
  teardownTimeout: '10m',   // Grafana Cloud allows at most 10 minutes; if rows are left, run it again
  // Grafana Cloud k6 only; `k6 run` on your own computer ignores this block.
  cloud: {
    name: 'Paint Trade HQ - load test cleanup',
    distribution: { sydney: { loadZone: 'amazon:au:sydney', percent: 100 } },
  },
};

const auth = (token, name) => ({ headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, tags: { name } });
const body = (res) => { try { return res.json(); } catch (_) { return null; } };

function kind429(res) {
  const j = body(res);
  if (j && j.detail === 'rate_limited') return 'app';
  const text = String(res.body || '');
  if (res.headers['Cf-Ray'] || /error\s*1015|<html/i.test(text)) return 'hosting';
  return 'other';
}

export function setup() {
  // Spaces typed before or after a value are ignored, and the email is lower-cased, as the app's sign-up saves it.
  const user = String(__ENV.PTHQ_TEST_ACCOUNT_USERNAME || '').trim().toLowerCase(), pass = String(__ENV.PTHQ_TEST_ACCOUNT_PASSWORD || '').trim();
  if (!user || !pass) fail('PTHQ_TEST_ACCOUNT_USERNAME / PTHQ_TEST_ACCOUNT_PASSWORD are not set — stop');
  // One sign-in for the whole run (the admin sign-in allows 10 tries per 5 minutes).
  const r = http.post(`${BASE}/api/admin/login`, JSON.stringify({ username: user, password: pass }), { headers: { 'Content-Type': 'application/json' }, tags: { name: 'sign in (once)' } });
  const j = body(r) || {};
  if (r.status === 429) fail(`sign-in refused: too many tries (${kind429(r)}) — wait 5 minutes and try again`);
  if (r.status === 401) fail('sign-in refused (401): the app says the email or password does not match — check both values in Grafana, then try again');
  if (r.status !== 200 || !j.token) fail(`sign-in refused (${r.status}) — stop`);
  // The guard that keeps this off every real business: the signed-in business's name must start with TS_.
  const p = http.get(`${BASE}/api/admin/profile`, auth(j.token, 'who am I (once)'));
  const pj = p.status === 200 ? body(p) || {} : {};
  const business = String((pj.business_profile || {}).business_name || '').trim();
  if (!business.startsWith('TS_')) fail(`the signed-in business's name is "${business}", which does not start with TS_ — refusing to start (Settings › Business › Business name)`);
  if (j.is_owner !== true) fail('the test login is not the owner of its business — refusing to start');
  console.log(`signed in to "${business}" · cleanup of every "${PREFIX}…" client and quote`);
  return { token: j.token, business };
}

export default function () {}

// Deletes every client and quote whose name starts with `prefix`, through the app's own routes. Returns what it did.
function sweep(token, prefix) {
  const A = auth(token, 'cleanup');
  const q = encodeURIComponent(prefix);
  let quotes = 0, clients = 0, refused = 0;
  for (let pass = 0; pass < 40; pass += 1) {
    let did = 0;
    for (const status of ['all', 'archived']) {
      const r = http.get(`${BASE}/api/estimates?q=${q}&limit=500&status=${status}`, A);
      const rows = r.status === 200 ? body(r) || [] : [];
      for (const e of rows.filter((x) => String(x.clientName || '').startsWith(prefix))) {
        if (e.status !== 'archived') http.patch(`${BASE}/api/estimates/${e.id}/status`, JSON.stringify({ status: 'archived' }), A);
        if (http.del(`${BASE}/api/estimates/${e.id}`, null, A).status === 200) { quotes += 1; did += 1; } else refused += 1;
      }
    }
    const r = http.get(`${BASE}/api/customers?q=${q}&include_archived=true`, A);
    const rows = r.status === 200 ? body(r) || [] : [];
    for (const c of rows.filter((x) => String(x.name || '').startsWith(prefix))) {
      if (http.del(`${BASE}/api/customers/${c.id}/hard`, null, A).status === 200) { clients += 1; did += 1; } else refused += 1;
    }
    if (!did) break;
  }
  const left = (() => {
    const a = http.get(`${BASE}/api/customers?q=${q}&include_archived=true`, A), b = http.get(`${BASE}/api/estimates?q=${q}&limit=500&status=all`, A), c = http.get(`${BASE}/api/estimates?q=${q}&limit=500&status=archived`, A);
    if (a.status !== 200 || b.status !== 200 || c.status !== 200) return null;
    return (body(a) || []).filter((x) => String(x.name || '').startsWith(prefix)).length + [...(body(b) || []), ...(body(c) || [])].filter((x) => String(x.clientName || '').startsWith(prefix)).length;
  })();
  return { quotes, clients, refused, left };
}

export function teardown(d) {
  if (!d || !d.token || !String(d.business).startsWith('TS_')) return;
  const s = sweep(d.token, PREFIX);
  console.log(`cleanup of "${PREFIX}…": ${s.quotes} quotes and ${s.clients} clients deleted; ${s.left === null ? 'the count left could not be read' : `${s.left} left`}${s.left ? ' — run it again' : ''}`);
}
