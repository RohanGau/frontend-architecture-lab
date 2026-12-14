import { parseLabApps, renderIndex, renderNotFound } from './modules/catalog/index.ts';

// Env is generated from wrangler.toml by `wrangler types` (worker-configuration.d.ts).
export type HubEnv = Partial<Pick<Env, 'LAB_APPS'>>;

const HEADERS: Record<string, string> = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'public, max-age=60',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy':
    "default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};

export function handle(request: Request, env: HubEnv): Response {
  const url = new URL(request.url);
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  if (url.pathname === '/lab') {
    return Response.redirect(`${url.origin}/lab/${url.search}`, 308);
  }
  const html =
    url.pathname === '/lab/'
      ? renderIndex(parseLabApps(env.LAB_APPS))
      : renderNotFound(url.pathname);
  const status = url.pathname === '/lab/' ? 200 : 404;
  return new Response(request.method === 'HEAD' ? null : html, { status, headers: HEADERS });
}

export default {
  fetch: (request, env) => handle(request, env),
} satisfies ExportedHandler<Env>;
