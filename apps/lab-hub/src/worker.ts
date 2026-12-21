import { STAGE_ROBOTS_HEADER, envFromHost } from '../../../shared/site-meta.ts';
import { parseLabApps } from './modules/catalog/index.ts';
import { DOCS } from './modules/docs/index.ts';
import { crawlAsset } from './modules/seo/index.ts';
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
async function headers(stage: boolean): Promise<Record<string, string>> {
  styleHash ??= sha256(STYLES);
  return {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'public, max-age=60',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    // Stage is never indexed, for HTML and for every file the hub serves (ADR-0009).
    ...(stage ? { 'X-Robots-Tag': STAGE_ROBOTS_HEADER } : {}),
    'Content-Security-Policy': [
      "default-src 'none'",
      `style-src 'sha256-${await styleHash}'`,
      "img-src 'self' data:",
      'script-src https://static.cloudflareinsights.com',
      'connect-src https://cloudflareinsights.com',
      "base-uri 'none'",
      "form-action 'none'",
      "frame-ancestors 'none'",
    ].join('; '),
  };
}

/** Never lets an exception reach Cloudflare's generic 1101 page; logs it for `wrangler tail`. */
export async function handle(request: Request, env_: HubEnv): Promise<Response> {
  try {
    return await route(request, env_);
  } catch (error) {
    console.error('[lab-hub] unhandled error', request.method, request.url, error);
    return new Response(request.method === 'HEAD' ? null : 'The lab index failed to render.\n', {
      status: 500,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex',
      },
    });
  }
}

async function route(request: Request, env_: HubEnv): Promise<Response> {
  const url = new URL(request.url);
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  if (url.pathname === '/lab') {
    return Response.redirect(`${url.origin}/lab/${url.search}`, 308);
  }
  const env = envFromHost(url.hostname);
  const stage = env === 'stage';
  const labApps = parseLabApps(env_.LAB_APPS);
  const asset = crawlAsset(
    url.pathname,
    env,
    labApps.map((a) => a.slug)
  );
  if (asset) {
    return new Response(request.method === 'HEAD' ? null : asset.body, {
      status: 200,
      headers: {
        ...(await headers(stage)),
        'Content-Type': asset.type,
        'Cache-Control': asset.cache,
      },
    });
  }
  const index = url.pathname === '/lab/';
  const html = index
    ? renderIndex({ apps: labApps, docs: DOCS, env })
    : renderNotFound(url.pathname, env);
  return new Response(request.method === 'HEAD' ? null : html, {
    status: index ? 200 : 404,
    headers: await headers(stage),
  });
}

export default {
  fetch: (request, env) => handle(request, env),
} satisfies ExportedHandler<Env>;
