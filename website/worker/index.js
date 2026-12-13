/**
 * Cloudflare Worker entry for the Paint Trade HQ website (13 Dec 2026; the site was built for Cloudflare Pages).
 *
 * The pages, pictures and clips are Workers Static Assets, served from ./dist without running this code
 * (wrangler.toml [assets]). This Worker runs only for /api/* (assets.run_worker_first) and hands each request to
 * the same handler the Pages Functions used, with a Pages-style context, so functions/api/*.js and
 * `npm run test:functions` stay exactly as they were.
 *
 *   /api/chat     functions/api/chat.js     the chat box
 *   /api/invite   functions/api/invite.js   the free-trial form, the newsletter box and chat leads
 *
 * Anything else under /api/ falls through to the static assets, which answer with the site's 404 page, as Pages did.
 */
import * as chat from '../functions/api/chat.js';
import * as invite from '../functions/api/invite.js';

const ROUTES = new Map([
  ['/api/chat', chat],
  ['/api/invite', invite],
]);
const METHODS = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'];

/** The handler Pages would pick: onRequestPost for POST and so on, GET's for HEAD, then onRequest. */
function handlerFor(mod, method) {
  const named = mod[`onRequest${method.charAt(0)}${method.slice(1).toLowerCase()}`];
  if (typeof named === 'function') return named;
  if (method === 'HEAD' && typeof mod.onRequestGet === 'function') return mod.onRequestGet;
  if (typeof mod.onRequest === 'function') return mod.onRequest;
  return null;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;
    const mod = ROUTES.get(path);
    if (!mod) return env.ASSETS.fetch(request);

    const method = request.method.toUpperCase();
    const handler = handlerFor(mod, method);
    if (!handler) {
      const allow = METHODS.filter((m) => handlerFor(mod, m)).join(', ');
      return new Response('Method not allowed', {
        status: 405,
        headers: { Allow: allow, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
      });
    }

    // The subset of the Pages Functions context the two handlers use, plus the rest of its shape.
    return handler({
      request,
      env,
      params: {},
      data: {},
      functionPath: path,
      waitUntil: (promise) => ctx.waitUntil(promise),
      passThroughOnException: () => ctx.passThroughOnException(),
      next: (input, init) => env.ASSETS.fetch(input ?? request, init),
    });
  },
};
