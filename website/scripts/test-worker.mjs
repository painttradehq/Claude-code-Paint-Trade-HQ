/**
 * Checks the Worker's routing (worker/index.js) in plain Node with a fake ASSETS binding and a stubbed network:
 * each /api/ route reaches its Pages-style handler with the right context, other methods get 405, unknown paths
 * fall through to the static assets. Run: npm run test:worker (after npm run build, which writes _lib/knowledge.js).
 */
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import worker from '../worker/index.js';
import { rateLimit } from '../functions/_lib/guard.js';

const SITE = 'https://pthq-website.example.workers.dev';
let passed = 0;
const ok = (name) => { passed++; console.log(`  ✓ ${name}`); };

globalThis.fetch = async () => new Response('{}', { status: 200 }); // nothing leaves the machine

const assetCalls = [];
const env = {
  ASSETS: { fetch: async (req) => { assetCalls.push(new URL(req.url ?? req).pathname); return new Response('asset', { status: 404, headers: { 'x-from': 'assets' } }); } },
};
const waited = [];
const ctx = { waitUntil: (p) => waited.push(p), passThroughOnException: () => {} };
const call = (path, init = {}) => worker.fetch(new Request(`${SITE}${path}`, init), env, ctx);

console.log('worker/index.js');
{
  let r = await call('/api/chat');
  assert.equal(r.status, 405); assert.equal(await r.text(), 'POST only.'); ok('GET /api/chat reaches onRequestGet (its own "POST only." answer)');

  r = await call('/api/chat/', { method: 'GET' });
  assert.equal(await r.text(), 'POST only.'); ok('a trailing slash still reaches the route');

  r = await call('/api/chat', { method: 'POST', headers: { origin: SITE, 'content-type': 'application/json' }, body: JSON.stringify({ messages: [{ role: 'user', content: 'hi' }] }) });
  assert.equal(r.status, 503); ok('POST /api/chat reaches onRequestPost (no key → 503, as on Pages)');

  r = await call('/api/chat', { method: 'PUT', body: 'x' });
  assert.equal(r.status, 405); assert.equal(r.headers.get('allow'), 'GET, HEAD, POST'); ok('PUT /api/chat → 405 with Allow');

  r = await call('/api/chat', { method: 'HEAD' });
  assert.equal(r.status, 405); assert.equal(r.headers.get('allow'), null); ok('HEAD uses the GET handler');

  r = await call('/api/invite', { method: 'GET' });
  assert.deepEqual(await r.json(), { error: 'POST only' }); ok('GET /api/invite reaches onRequestGet (its own "POST only")');

  r = await call('/api/invite', {
    method: 'POST',
    headers: { origin: SITE, 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.9' },
    body: JSON.stringify({ name: 'Mia', business: 'Harbourline Painting', email: 'mia@example.com', location: 'Mosman NSW', plan: 'small-business', billing: 'monthly' }),
  });
  assert.equal(r.status, 503); ok('POST /api/invite reaches onRequestPost (no email key → 503, as on Pages)');

  // With an email key the requester's confirmation is finished after the answer, through ctx.waitUntil.
  const mail = { ...env, RESEND_API_KEY: 'rk', INVITE_FROM: 'Paint Trade HQ website <website@painttradehq.co>' };
  waited.length = 0;
  r = await worker.fetch(new Request(`${SITE}/api/invite`, {
    method: 'POST',
    headers: { origin: SITE, 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.10' },
    body: JSON.stringify({ name: 'Mia', business: 'Harbourline Painting', email: 'mia2@example.com', location: 'Mosman NSW', plan: 'small-business', billing: 'monthly' }),
  }), mail, ctx);
  assert.equal(r.status, 200);
  assert.ok(waited.length >= 1, 'nothing was handed to waitUntil');
  await Promise.all(waited);
  ok('a good request is answered 200 and the confirmation goes through ctx.waitUntil');

  assetCalls.length = 0;
  r = await call('/api/nothing-here');
  assert.equal(r.headers.get('x-from'), 'assets'); assert.deepEqual(assetCalls, ['/api/nothing-here']); ok('unknown /api/ path falls through to the assets (the 404 page)');

  r = await call('/api/invite-extra', { method: 'POST', body: 'x' });
  assert.equal(r.headers.get('x-from'), 'assets'); ok('a route name is matched whole, not by prefix');
  // On Pages a new file in functions/api/ became a route by itself; on the Worker it needs an entry in ROUTES.
  for (const f of readdirSync(new URL('../functions/api/', import.meta.url)).filter((n) => n.endsWith('.js'))) {
    assetCalls.length = 0;
    await call(`/api/${f.replace(/\.js$/, '')}`);
    assert.equal(assetCalls.length, 0, `functions/api/${f} has no route in worker/index.js`);
  }
  ok('every handler in functions/api/ has a route in the Worker');

  // A Rate Limiting binding's window is 10 or 60 s; a one-a-day limit must not be answered by it.
  const always = { limit: async () => ({ success: true }) };
  const day = { binding: 'INVITE_CONFIRM_LIMIT', key: 'a@example.com', limit: 1, period: 86400 };
  assert.equal(await rateLimit({ INVITE_CONFIRM_LIMIT: always }, day), true);
  assert.equal(await rateLimit({ INVITE_CONFIRM_LIMIT: always }, day), false);
  ok('a one-a-day limit ignores a Rate Limiting binding and holds');
}

console.log(`\n${passed} checks passed`);
