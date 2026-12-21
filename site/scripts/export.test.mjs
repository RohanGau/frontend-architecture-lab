import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { headersFile, injectCsp, inlineScriptHashes } from './export.mjs';

const sha = (s) => `'sha256-${createHash('sha256').update(s).digest('base64')}'`;
const page = (body) => `<html><head><meta charSet="utf-8"/></head><body>${body}</body></html>`;

describe('export CSP', () => {
  it('hashes inline scripts and skips external and JSON-LD scripts', () => {
    const html = page(
      '<script>self.__next_f.push([1])</script><script src="/lab/a.js" async=""></script>' +
        '<script type="application/ld+json">{"a":1}</script><script>self.__next_f.push([1])</script>'
    );
    expect(inlineScriptHashes(html)).toEqual([sha('self.__next_f.push([1])')]);
  });

  it('puts the policy right after the charset, before any script', () => {
    const out = injectCsp(page('<script>x()</script>'));
    const meta = out.indexOf('http-equiv="Content-Security-Policy"');
    expect(meta).toBeGreaterThan(out.indexOf('charSet'));
    expect(meta).toBeLessThan(out.indexOf('<script>'));
    expect(out).toContain(`script-src 'self' ${sha('x()')} https://static.cloudflareinsights.com`);
    expect(out).not.toContain('unsafe-inline');
  });

  it('refuses a page it cannot protect', () => {
    expect(() => injectCsp('<html><head></head></html>')).toThrow(/charSet/);
  });

  it('marks stage as noindex in headers, production not', () => {
    expect(headersFile(true)).toContain('X-Robots-Tag: noindex, nofollow');
    expect(headersFile(false)).not.toContain('X-Robots-Tag');
    expect(headersFile(false)).toContain("frame-ancestors 'none'");
  });
});
