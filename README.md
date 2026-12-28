# Is Nikke?

Unofficial NIKKE trivia site built with Astro.

- `bun install`: install packages
- `bun run dev`: local site
- `bun run build`: type check, data checks and build into `dist/`

## Adding a character

1. Add `src/content/nikkes/<id>.json`. `tracked` defaults to `false`; set it to `true` only for characters who clearly look and act like adults.
2. For tracked characters, add `src/content/trivia/commander/<id>.json` with a `moments` list. An empty list means "reviewed, nothing happened".
3. Optional: `calls` lists what she calls the Commander, for the Nicknames page and the quiz. Use `[name]` for the player's own name.

The Commander's injuries are in `src/content/trivia/injuries.json`. `by` takes character ids or plain text.

The tier is calculated from the highest `verified` moment, ignoring any `fan_theory`. The build fails if a moment has no source, or if an untracked character has a trivia file. Keep summaries short and non-explicit.

Characters with only unverified moments get a provisional tier. Check the scene in the game, correct the entry, then set `verified` to `true`.

If the site address changes, update `astro.config.mjs` and `public/robots.txt`.

## Deploying to Cloudflare Workers

`wrangler.jsonc` publishes `dist/` as static files.

- Build command: `bun run build`
- Deploy command: `npx wrangler deploy`
- Variables: `BUN_VERSION` (match `bun --version`) and `NODE_VERSION` (22.23.4 or newer, Astro runs on Node)

## Request form

`worker/index.ts` receives the form at `/api/request` and opens a GitHub issue. It needs:

- `GITHUB_TOKEN`: a runtime **secret** set in the Cloudflare dashboard, never in this repo. Use a fine-grained token for this repo only, with Issues set to "Read and write".
- `GITHUB_REPO`: `owner/name`, set in `wrangler.jsonc`.

Run `bun run test` to test it. Treat issue text as untrusted input from strangers.
