import { STAGE_ROBOTS_HEADER, envFromHost } from '../../../shared/site-meta.ts';
import { assetType } from './modules/assets/index.ts';
import { parseLabApps } from './modules/catalog/index.ts';
import { crawlAsset } from './modules/seo/index.ts';
import { CSP, renderIndex, renderNotFound } from './modules/page/index.ts';
import { WALKTHROUGH } from './modules/walkthrough/index.ts';

// Env is generated from wrangler.toml by `wrangler types` (worker-configuration.d.ts).
// ASSETS is the static-assets binding for the built walkthrough SPA (web/, docs/adr/0010).
export type HubEnv = Partial<Pick<Env, 'LAB_APPS' | 'ASSETS'>>;

/** Headers every response carries; stage is never indexed, for HTML and for every file (ADR-0009). */
const baseHeaders = (stage: boolean): Record<string, string> => ({
  'X-Content-Type-Options': 'nosniff',
  ...(stage ? { 'X-Robots-Tag': STAGE_ROBOTS_HEADER } : {}),
});

function headers(stage: boolean): Record<string, string> {
  return {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'public, max-age=60',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': CSP,
    ...baseHeaders(stage),
  };
}

/** Built SPA files under /lab/assets/: hashed names, so cached for a year. Anything else is a 404. */
async function serveAsset(
  request: Request,
  env_: HubEnv,
  type: string,
  stage: boolean
): Promise<Response> {
  const found = await env_.ASSETS?.fetch(request);
  if (!found?.ok) {
    return new Response(request.method === 'HEAD' ? null : 'Not found\n', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
        ...baseHeaders(stage),
      },
    });
  }
  return new Response(request.method === 'HEAD' ? null : found.body, {
    status: 200,
    headers: {
      'Content-Type': type,
      'Cache-Control': 'public, max-age=31536000, immutable',
      ...baseHeaders(stage),
    },
  });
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
  const published = labApps.map((a) => a.slug);
  const spaType = assetType(url.pathname);
  if (spaType) return serveAsset(request, env_, spaType, stage);
  const asset = crawlAsset(url.pathname, env, published);
  if (asset) {
    return new Response(request.method === 'HEAD' ? null : asset.body, {
      status: 200,
      headers: {
        ...headers(stage),
        'Content-Type': asset.type,
        'Cache-Control': asset.cache,
      },
    });
  }
  const index = url.pathname === '/lab/';
  const html = index
    ? renderIndex({ data: WALKTHROUGH, published, env })
    : renderNotFound(url.pathname, env);
  return new Response(request.method === 'HEAD' ? null : html, {
    status: index ? 200 : 404,
    headers: headers(stage),
  });
}

export default {
  fetch: (request, env) => handle(request, env),
} satisfies ExportedHandler<Env>;
