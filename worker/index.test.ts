import { afterEach, expect, test } from 'bun:test';
import worker, { type Env } from './index';

const real = globalThis.fetch;
afterEach(() => void (globalThis.fetch = real));

const limiter = (success = true) => ({ limit: async () => ({ success }) });
const env = (over: Partial<Env> = {}): Env => ({
  ASSETS: { fetch: async () => new Response('asset') },
  PER_VISITOR: limiter(), EVERYONE: limiter(),
  GITHUB_TOKEN: 'secret-token', GITHUB_REPO: 'secret-owner/secret-repo', ...over,
});
const good = { kind: 'scene', character: 'Rapi', details: 'A hug in bond episode 5' };

async function send(data: unknown, e = env(), headers: Record<string, string> = {}, status = 201) {
  const calls: { url: string; init: any }[] = [];
  globalThis.fetch = (async (url: any, init: any) => {
    calls.push({ url: String(url), init });
    return new Response('{"html_url":"https://github.com/secret-owner/secret-repo/issues/1"}', { status });
  }) as any;
  const res = await worker.fetch(new Request('https://site.test/api/request', {
    method: 'POST', body: typeof data === 'string' ? data : JSON.stringify(data),
    headers: { Origin: 'https://site.test', 'Content-Type': 'application/json', ...headers },
  }), e);
  const text = await res.text();
  expect(text).not.toContain('secret'); // repo and token never reach visitors
  return { status: res.status, calls };
}

test('creates an issue', async () => {
  const r = await send(good);
  expect(r.status).toBe(201);
  expect(r.calls[0].url).toBe('https://api.github.com/repos/secret-owner/secret-repo/issues');
  expect(JSON.parse(r.calls[0].init.body).title).toBe('[New scene] Rapi');
});
test('keeps mentions and markdown inert', async () => {
  const r = await send({ ...good, character: '@someone #1 Rapi', details: 'hello\n\n@someone ![x](https://e.com/i.png)\r@other' });
  const issue = JSON.parse(r.calls[0].init.body);
  expect(issue.title).not.toMatch(/[@#]/);
  for (const line of issue.body.split(/[\r\n]+/)) if (line.includes('@')) expect(line).toStartWith('    ');
});
test('hides GitHub failures', async () => expect((await send(good, env(), {}, 401)).status).toBe(502));
test.each([
  ['other site', good, env(), { Origin: 'https://evil.test' }, 403],
  ['wrong type', good, env(), { 'Content-Type': 'text/plain' }, 415],
  ['no secrets', good, env({ GITHUB_TOKEN: undefined }), {}, 503],
  ['visitor limit', good, env({ PER_VISITOR: limiter(false) }), {}, 429],
  ['global limit', good, env({ EVERYONE: limiter(false) }), {}, 429],
  ['bad json', '{', env(), {}, 400],
  ['null json', 'null', env(), {}, 400],
  ['bad kind', { ...good, kind: 'toString' }, env(), {}, 400],
  ['no name', { ...good, character: ' ' }, env(), {}, 400],
  ['short details', { ...good, details: 'hi' }, env(), {}, 400],
  ['too long', { ...good, details: 'x'.repeat(11000) }, env(), {}, 413],
  ['bot trap', { ...good, website: 'x' }, env(), {}, 201],
] as const)('%s never reaches GitHub', async (_n, data, e, headers, status) => {
  const r = await send(data, e, headers as any);
  expect(r.status).toBe(status);
  expect(r.calls.length).toBe(0);
});
test('other paths serve the site', async () =>
  expect(await (await worker.fetch(new Request('https://site.test/'), env())).text()).toBe('asset'));
