import { getCollection } from 'astro:content';
import { getRoster } from './commander';

/** All chapters in order. Stops the build if one lists a character id that doesn't exist. */
export async function getChapters() {
  const all = (await getCollection('chapters')).map((c) => c.data).sort((a, b) => Number(a.id) - Number(b.id));
  const ids = new Set((await getRoster()).map((n) => n.id));
  for (const c of all) {
    for (const id of c.characters) {
      if (/^[a-z]/.test(id) && !ids.has(id)) throw new Error(`chapters.json: no character with the id "${id}"`);
    }
  }
  return all;
}
