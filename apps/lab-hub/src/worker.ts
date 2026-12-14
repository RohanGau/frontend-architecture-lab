import { parseLabApps } from './modules/catalog/index.ts';
import { DOCS } from './modules/docs/index.ts';
import { STYLES, renderIndex, renderNotFound } from './modules/page/index.ts';

// Env is generated from wrangler.toml by `wrangler types` (worker-configuration.d.ts).
export type HubEnv = Partial<Pick<Env, 'LAB_APPS'>>;

let styleHash: Promise<string> | undefined;
const sha256 = async (text: string) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return btoa(String.fromCharCode(...new Uint8Array(digest)));
};

// The only inline style is allowed by hash; no script of ours runs. The Cloudflare Web Analytics
// beacon is injected into HTML by the zone, so it is allowed as on the rest of the site.
async function headers(): Promise<Record<string, string>> {
  styleHash ??= sha256(STYLES);
  return {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'public, max-age=60',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': [
      "default-src 'none'",
      `style-src 'sha256-${await styleHash}'`,
      'img-src data:',
      'script-src https://static.cloudflareinsights.com',
      'connect-src https://cloudflareinsights.com',
      "base-uri 'none'",
      "form-action 'none'",
      "frame-ancestors 'none'",
    ].join('; '),
  };
}

export async function handle(request: Request, env: HubEnv): Promise<Response> {
  const url = new URL(request.url);
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  if (url.pathname === '/lab') {
    return Response.redirect(`${url.origin}/lab/${url.search}`, 308);
  }
  const stage = url.hostname.startsWith('stage.');
  const index = url.pathname === '/lab/';
  const html = index
    ? renderIndex({ apps: parseLabApps(env.LAB_APPS), docs: DOCS, stage })
    : renderNotFound(url.pathname, stage);
  return new Response(request.method === 'HEAD' ? null : html, {
    status: index ? 200 : 404,
    headers: await headers(),
  });
}

export default {
  fetch: (request, env) => handle(request, env),
} satisfies ExportedHandler<Env>;
