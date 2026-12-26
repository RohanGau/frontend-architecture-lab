import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { fetchRelease } from './fetch-learning-release.mjs';

const body = JSON.stringify({ schemaVersion: 1, track: 'architecture', number: 7, groups: [] });
const sha = createHash('sha256').update(body).digest('hex');
const fake = (status, text, etag) => async (url) => {
  fake.last = String(url);
  return new Response(text, { status, headers: etag ? { ETag: etag } : {} });
};

describe('fetchRelease', () => {
  it('returns the current release when its body matches the ETag checksum', async () => {
    const out = await fetchRelease('https://api.example.com', {
      fetchImpl: fake(200, body, `"${sha}"`),
    });
    expect(out).toEqual({ body, number: 7 });
    expect(fake.last).toBe(
      'https://api.example.com/api/v1/learning/tracks/architecture/releases/current'
    );
  });

  it('accepts a weak ETag from a proxy', async () => {
    await expect(
      fetchRelease('https://api.example.com', { fetchImpl: fake(200, body, `W/"${sha}"`) })
    ).resolves.toMatchObject({ number: 7 });
  });

  it('rejects a body that does not match its checksum, or has none', async () => {
    const tampered = body.replace('7', '8');
    await expect(
      fetchRelease('https://api.example.com', { fetchImpl: fake(200, tampered, `"${sha}"`) })
    ).rejects.toThrow(/checksum mismatch/);
    await expect(
      fetchRelease('https://api.example.com', { fetchImpl: fake(200, body) })
    ).rejects.toThrow(/ETag missing/);
  });

  it('fails on HTTP errors, other tracks and plain http', async () => {
    await expect(
      fetchRelease('https://api.example.com', { fetchImpl: fake(404, '{}', '"x"') })
    ).rejects.toThrow(/HTTP 404/);
    const dsa = body.replace('architecture', 'dsa');
    const dsaSha = createHash('sha256').update(dsa).digest('hex');
    await expect(
      fetchRelease('https://api.example.com', { fetchImpl: fake(200, dsa, `"${dsaSha}"`) })
    ).rejects.toThrow(/not a architecture release/);
    await expect(fetchRelease('http://api.example.com')).rejects.toThrow(/https/);
  });

  it('retries a waking or failing API with backoff, but not a missing release', async () => {
    const waits = [];
    const answers = [
      () => Promise.reject(new Error('fetch failed')),
      () => new Response('', { status: 503 }),
      () => new Response(body, { status: 200, headers: { ETag: `"${sha}"` } }),
    ];
    const flaky = async () => answers.shift()();
    const retry = { wait: async (ms) => waits.push(ms) };
    await expect(
      fetchRelease('https://api.example.com', { fetchImpl: flaky, retry })
    ).resolves.toMatchObject({ number: 7 });
    expect(waits).toEqual([2000, 4000]);

    let calls = 0;
    const down = async () => (calls++, new Response('', { status: 502 }));
    await expect(
      fetchRelease('https://api.example.com', { fetchImpl: down, retry })
    ).rejects.toThrow(/HTTP 502 \(gave up after 4 attempts\)/);
    expect(calls).toBe(4);

    calls = 0;
    const missing = async () => (calls++, new Response('', { status: 404 }));
    await expect(
      fetchRelease('https://api.example.com', { fetchImpl: missing, retry })
    ).rejects.toThrow(/HTTP 404$/);
    expect(calls).toBe(1);
  });
});
