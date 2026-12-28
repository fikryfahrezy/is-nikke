import { getCollection } from 'astro:content';
import { getRoster } from './commander';

/** All incidents in order. Stops the build if one blames a character id that doesn't exist. */
export async function getInjuries() {
  const all = (await getCollection('injuries')).map((i) => i.data).sort((a, b) => a.id.localeCompare(b.id));
  const ids = new Set((await getRoster()).map((n) => n.id));
  for (const by of all.flatMap((i) => i.by)) {
    if (/^[a-z]/.test(by) && !ids.has(by)) throw new Error(`injuries.json: no character with the id "${by}"`);
  }
  return all;
}
