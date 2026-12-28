# Is Nikke?

Unofficial NIKKE trivia site built with Astro.

- `bun install`: install packages
- `bun run dev`: local site
- `bun run build`: type check, data checks and build into `dist/`

## Adding a character

1. Add `src/content/nikkes/<id>.json`. `tracked` defaults to `false`; set it to `true` only for characters who clearly look and act like adults.
2. For tracked characters, add `src/content/trivia/commander/<id>.json` with a `moments` list. An empty list means "reviewed, nothing happened".

The tier is calculated from the highest `verified` moment that is not a `fan_theory`. The build fails if a moment has no source, or if an untracked character has a trivia file. Keep summaries short and non-explicit.

Delete the `sample-*.json` files in both folders before launch.

## Deploying to Cloudflare Pages

- Build command: `bun run build`
- Output folder: `dist`
- Variables: `BUN_VERSION` (match `bun --version`) and `NODE_VERSION` (22.23.4 or newer, Astro runs on Node)
