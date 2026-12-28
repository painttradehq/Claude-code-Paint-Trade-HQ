// Paint Trade HQ — controlled load test, signed in as the TS_ test business only.
// One self-contained file: paste it into Grafana Cloud k6's script editor, or run it with `k6 run`. See README.md.
// The login comes from two environment variables. Never type a value into this file.
//   PTHQ_TEST_ACCOUNT_USERNAME, PTHQ_TEST_ACCOUNT_PASSWORD
import http from 'k6/http';
import { check, sleep, fail } from 'k6';
import { Counter } from 'k6/metrics';

// ---------------------------------------------------------------- settings
const BASE = (__ENV.BASE || 'https://painttradehq.co').replace(/\/+$/, '');
const MODE = __ENV.MODE || 'run';                                // "run", or "cleanup" (deletes every TS_ K6 client and quote, sends no load)
const LEVELS = (__ENV.LEVELS || '25,50,100').split(',').map(Number); // people at once, one level after the other
const STEADY = __ENV.STEADY || '3m';                             // each level is held this long
const RAMP = __ENV.RAMP || '30s';                                // the climb to each level, and the drop at the end
const PACE = [3, 5];                                             // seconds between one person's actions
const WRITE_SHARE = 0.15;                                        // 15 turns in 100: create a client → update it → create a quote for it
const P95_MS = Number(__ENV.P95_MS || 5000);                     // stop when the 95th percentile goes past this
const MAX_FAIL = 0.05;                                           // stop when more than 5% of requests fail
const PREFIX = 'TS_ K6';                                         // every row this script makes starts with this; cleanup deletes only these
const TODAY = new Date();
const day = (d) => d.toISOString().slice(0, 10);
const FROM = day(new Date(Date.UTC(TODAY.getUTCFullYear(), TODAY.getUTCMonth(), 1)));
const TO = day(new Date(Date.UTC(TODAY.getUTCFullYear(), TODAY.getUTCMonth() + 2, 0)));
const READS = [                                                  // the other 85 turns: one of these owner reads, picked at random
  ['dashboard', '/api/dashboard/home'], ['clients', '/api/customers'], ['quotes', '/api/estimates'], ['invoices', '/api/invoices'],
  ['jobs', '/api/projects'], ['calendar', `/api/calendar/feed?from=${FROM}&to=${TO}`], ['leads', '/api/leads'],
];
// Every route this file calls:
//   once, in setup:   POST /api/admin/login · GET /api/admin/profile (the business's name, for the TS_ guard)
//   the load:         the seven GETs above · POST /api/customers · PATCH /api/customers/{id} · POST /api/estimates
//   cleanup:          GET /api/customers?q= · GET /api/estimates?q= · PATCH /api/estimates/{id}/status (archived) ·
//                     DELETE /api/estimates/{id} · DELETE /api/customers/{id}/hard
// Never called: any other login, reset or sign-up route, /api/public/*, /api/platform/*, /api/blobs/*, /api/calendar/feed.ics,
//   /api/qr-codes/*, /api/leads/inbound, the daily-report exports, anything that sends an email, text or push, Lucy or any AI route,
//   Stripe, client links, crew logins, Settings.
// ----------------------------------------------------------------

if (LEVELS.some((n) => !(n >= 1 && n <= 100))) throw new Error('cap: every level must be between 1 and 100 people');

const badGateway = new Counter('bad_gateway_502');
const limitedByApp = new Counter('rate_limited_429_app');          // the app's own: JSON {"detail":"rate_limited"} with Retry-After
const limitedByHosting = new Counter('rate_limited_429_hosting');  // the hosting edge's: an HTML page / "error 1015" with a cf-ray header
const limitedOther = new Counter('rate_limited_429_other');        // a 429 that matches neither shape

const stages = [];
for (const n of LEVELS) stages.push({ duration: RAMP, target: n }, { duration: STEADY, target: n });
stages.push({ duration: RAMP, target: 0 });

export const options = MODE === 'cleanup'
  ? { scenarios: { cleanup: { executor: 'shared-iterations', vus: 1, iterations: 1 } }, setupTimeout: '60s', teardownTimeout: '60m' }
  : {
    scenarios: { live: { executor: 'ramping-vus', startVUs: 1, stages, gracefulRampDown: '10s', gracefulStop: '10s' } },
    // The stop rule: any one of these ends the run at once. The two rates wait 15 s so one slow first request cannot end it.
    thresholds: {
      http_req_failed: [{ threshold: `rate<=${MAX_FAIL}`, abortOnFail: true, delayAbortEval: '15s' }],
      http_req_duration: [{ threshold: `p(95)<=${P95_MS}`, abortOnFail: true, delayAbortEval: '15s' }],
      bad_gateway_502: [{ threshold: 'count<1', abortOnFail: true }],
      rate_limited_429_app: [{ threshold: 'count<1', abortOnFail: true }],
      rate_limited_429_hosting: [{ threshold: 'count<1', abortOnFail: true }],
      rate_limited_429_other: [{ threshold: 'count<1', abortOnFail: true }],
    },
    setupTimeout: '60s', teardownTimeout: '60m',
    summaryTrendStats: ['avg', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
    // Grafana Cloud k6 only; `k6 run` on your own computer ignores this block. The zone can be changed (Sydney is where the clients are).
    cloud: { name: 'Paint Trade HQ — live load test (TS_ test business)', distribution: { sydney: { loadZone: 'amazon:au:sydney', percent: 100 } } },
  };
if (MODE === 'cleanup') options.cloud = { name: 'Paint Trade HQ — load test cleanup', distribution: { sydney: { loadZone: 'amazon:au:sydney', percent: 100 } } };

const auth = (token, name) => ({ headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, tags: { name } });
const body = (res) => { try { return res.json(); } catch (_) { return null; } };

function kind429(res) {
  const j = body(res);
  if (j && j.detail === 'rate_limited') return 'app';
  const text = String(res.body || '');
  if (res.headers['Cf-Ray'] || /error\s*1015|<html/i.test(text)) return 'hosting';
  return 'other';
}

// Counts the stop-rule statuses. Returns the response.
function seen(name, res) {
  if (res.status === 502) { badGateway.add(1); console.error(`502 on "${name}" — the stop rule ends the run`); }
  if (res.status === 429) {
    const k = kind429(res);
    (k === 'app' ? limitedByApp : k === 'hosting' ? limitedByHosting : limitedOther).add(1);
    console.error(`429 on "${name}" from ${k === 'app' ? "the app's own limiter" : k === 'hosting' ? 'the hosting edge' : 'an unknown source'}${res.headers['Retry-After'] ? `, Retry-After ${res.headers['Retry-After']}s` : ''} — the stop rule ends the run`);
  }
  check(res, { [name]: (x) => x.status === 200 });
  return res;
}
const pause = () => sleep(PACE[0] + Math.random() * (PACE[1] - PACE[0]));

export function setup() {
  const user = __ENV.PTHQ_TEST_ACCOUNT_USERNAME, pass = __ENV.PTHQ_TEST_ACCOUNT_PASSWORD;
  if (!user || !pass) fail('PTHQ_TEST_ACCOUNT_USERNAME / PTHQ_TEST_ACCOUNT_PASSWORD are not set — stop');
  // One sign-in for the whole run (the admin sign-in allows 10 tries per 5 minutes).
  const r = http.post(`${BASE}/api/admin/login`, JSON.stringify({ username: user, password: pass }), { headers: { 'Content-Type': 'application/json' }, tags: { name: 'sign in (once)' } });
  const j = body(r) || {};
  if (r.status === 429) fail(`sign-in refused: too many tries (${kind429(r)}) — wait 5 minutes and try again`);
  if (r.status !== 200 || !j.token) fail(`sign-in refused (${r.status}) — stop`);
  // The guard that keeps this off every real business: the signed-in business's name must start with TS_.
  const p = http.get(`${BASE}/api/admin/profile`, auth(j.token, 'who am I (once)'));
  const pj = p.status === 200 ? body(p) || {} : {};
  const business = String((pj.business_profile || {}).business_name || '').trim();
  if (!business.startsWith('TS_')) fail('the signed-in business\'s name does not start with TS_ — refusing to start');
  if (j.is_owner !== true) fail('the test login is not the owner of its business — refusing to start');
  const mark = `${PREFIX} ${Date.now().toString(36)}`;   // this run's own rows
  console.log(`signed in to "${business}" · ${MODE === 'cleanup' ? `cleanup of every "${PREFIX}…" row` : `levels ${LEVELS.join(', ')} · this run's rows start "${mark}"`}`);
  return { token: j.token, business, mark };
}

export default function (d) {
  if (MODE === 'cleanup') return;
  if (Math.random() >= WRITE_SHARE) {
    const [name, path] = READS[Math.floor(Math.random() * READS.length)];
    seen(name, http.get(BASE + path, auth(d.token, name)));
    pause();
    return;
  }
  const label = `${d.mark} ${__VU}-${__ITER}`;
  const c = seen('create client', http.post(`${BASE}/api/customers`, JSON.stringify({ name: label }), auth(d.token, 'create client')));
  pause();
  const id = c.status === 200 ? (body(c) || {}).id : null;
  if (!id) return;
  seen('update client', http.patch(`${BASE}/api/customers/${id}`, JSON.stringify({ phone: '0400 000 000' }), auth(d.token, 'update client')));
  pause();
  seen('create quote', http.post(`${BASE}/api/estimates`, JSON.stringify({ customer_id: id, clientName: label }), auth(d.token, 'create quote')));
  pause();
}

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
        sleep(0.05);
      }
    }
    const r = http.get(`${BASE}/api/customers?q=${q}&include_archived=true`, A);
    const rows = r.status === 200 ? body(r) || [] : [];
    for (const c of rows.filter((x) => String(x.name || '').startsWith(prefix))) {
      if (http.del(`${BASE}/api/customers/${c.id}/hard`, null, A).status === 200) { clients += 1; did += 1; } else refused += 1;
      sleep(0.05);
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

// Runs after a normal end and after the stop rule. A normal run deletes its own rows; MODE=cleanup deletes every "TS_ K6…" row.
export function teardown(d) {
  if (!d || !d.token || !String(d.business).startsWith('TS_')) return;
  const prefix = MODE === 'cleanup' ? PREFIX : d.mark;
  const s = sweep(d.token, prefix);
  console.log(`cleanup of "${prefix}…": ${s.quotes} quotes and ${s.clients} clients deleted; ${s.left === null ? 'the count left could not be read' : `${s.left} left`}${s.left ? ' — run again with -e MODE=cleanup' : ''}`);
}

// The end-of-run lines for `k6 run`. Grafana Cloud shows the same thresholds on its own result page.
export function handleSummary(data) {
  const m = data.metrics, v = (k, f) => (m[k] && m[k].values && m[k].values[f] !== undefined ? m[k].values[f] : 0);
  const broke = (k) => !!(m[k] && m[k].thresholds && Object.values(m[k].thresholds).some((t) => t.ok === false));
  const why = [];
  if (broke('rate_limited_429_hosting')) why.push('a 429 from the hosting edge');
  if (broke('rate_limited_429_app')) why.push("a 429 from the app's own limiter");
  if (broke('rate_limited_429_other')) why.push('a 429 of an unknown kind');
  if (broke('bad_gateway_502')) why.push('a 502');
  if (broke('http_req_failed')) why.push(`more than ${MAX_FAIL * 100}% of requests failed`);
  if (broke('http_req_duration')) why.push(`the 95th percentile went past ${P95_MS} ms`);
  const lines = [
    '', `Paint Trade HQ load test — ${MODE}`,
    `  requests            ${v('http_reqs', 'count')}`,
    `  failed              ${(v('http_req_failed', 'rate') * 100).toFixed(2)}%`,
    `  response time       median ${Math.round(v('http_req_duration', 'med'))} ms · 95th percentile ${Math.round(v('http_req_duration', 'p(95)'))} ms · slowest ${Math.round(v('http_req_duration', 'max'))} ms`,
    `  most people at once ${v('vus_max', 'value')}`,
    `  502                 ${v('bad_gateway_502', 'count')}`,
    `  429 from the app    ${v('rate_limited_429_app', 'count')}`,
    `  429 from hosting    ${v('rate_limited_429_hosting', 'count')}`,
    `  429 of another kind ${v('rate_limited_429_other', 'count')}`,
    MODE === 'cleanup' ? '' : `  stop rule           ${why.length ? `STOPPED THE RUN: ${why.join('; ')}` : 'did not fire'}`, '',
  ];
  return { stdout: lines.join('\n') };
}
