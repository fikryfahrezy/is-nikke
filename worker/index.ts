// Turns the public request form into a GitHub issue.
// Never send the token or GitHub's error text back in a response.

interface RateLimit { limit(options: { key: string }): Promise<{ success: boolean }> }

export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  PER_VISITOR: RateLimit;
  EVERYONE: RateLimit;
  GITHUB_TOKEN?: string;
  GITHUB_REPO?: string; // "owner/name"
}

const KINDS: Record<string, string> = {
  character: 'New character',
  scene: 'New scene',
  correction: 'Correction',
};
const MAX_BODY = 10_000;

const reply = (status: number, message: string) =>
  Response.json({ message }, { status, headers: { 'Cache-Control': 'no-store' } });

const oneLine = (s: string) => s.replace(/[\p{Cc}\p{Cf}@#`<>[\]]/gu, ' ').replace(/\s+/g, ' ').trim();
// Indented lines are a Markdown code block, so mentions, links and images stay plain text.
const quoted = (s: string) => s.split(/\r\n|[\n\r\u2028\u2029]/).map((line) => `    ${line}`).join('\n');

async function handleRequest(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return reply(405, 'Use the request form.');
  if (request.headers.get('Origin') !== new URL(request.url).origin)
    return reply(403, 'Please use the form on this site.');
  if (!request.headers.get('Content-Type')?.startsWith('application/json'))
    return reply(415, 'Please use the form on this site.');
  if (!env.GITHUB_TOKEN || !env.GITHUB_REPO) return reply(503, 'Requests are not open yet. Please try later.');

  const visitor = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const allowed =
    (await env.PER_VISITOR.limit({ key: visitor })).success &&
    (await env.EVERYONE.limit({ key: 'all' })).success;
  if (!allowed) return reply(429, 'Too many requests. Please wait a minute and try again.');

  if (Number(request.headers.get('Content-Length') ?? 0) > MAX_BODY) return reply(413, 'That is too long.');
  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply(413, 'That is too long.');

  let data: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') throw new Error();
    data = parsed as Record<string, unknown>;
  } catch {
    return reply(400, 'That request could not be read.');
  }
  const text = (key: string) => (typeof data[key] === 'string' ? (data[key] as string).trim() : '');

  // Hidden field that only bots fill in: pretend it worked.
  if (text('website')) return reply(201, 'Request sent. Thank you!');

  const kind = Object.hasOwn(KINDS, text('kind')) ? KINDS[text('kind')] : undefined;
  const character = oneLine(text('character'));
  const details = text('details');
  if (!kind) return reply(400, 'Pick a request type.');
  if (!character || character.length > 60) return reply(400, 'Enter a character name of up to 60 characters.');
  if (details.length < 10 || details.length > 1000) return reply(400, 'Write between 10 and 1000 characters of details.');

  const body = [quoted(details), 'Sent from the website form. Not verified.'].join('\n\n');
  try {
    const res = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/issues`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'User-Agent': 'request-form',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: JSON.stringify({ title: `[${kind}] ${character}`, body }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error('GitHub issue failed with status', res.status);
      return reply(502, 'The request could not be sent. Please try again later.');
    }
  } catch {
    console.error('GitHub issue request did not complete');
    return reply(502, 'The request could not be sent. Please try again later.');
  }
  return reply(201, 'Request sent. Thank you!');
}

export default {
  fetch(request: Request, env: Env) {
    return new URL(request.url).pathname === '/api/request' ? handleRequest(request, env) : env.ASSETS.fetch(request);
  },
};
