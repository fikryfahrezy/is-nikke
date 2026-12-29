import { getCollection, type CollectionEntry } from 'astro:content';
import { ACTS, TIERS, type TierId } from './labels';

export type Moment = CollectionEntry<'commander'>['data']['moments'][number];

/** The moments that decide the tier: everything except fan theories. */
export function deciding(moments: Moment[]): Moment[] {
  return moments.filter((m) => m.type !== 'fan_theory');
}

const rank = (id: TierId) => TIERS.findIndex((t) => t.id === id);

export function tierOf(moments: Moment[], checked = false): TierId {
  if (moments.length === 0 && !checked) return '?';
  return deciding(moments)
    .map((m): TierId => ACTS[m.act].tier)
    .reduce<TierId>((best, t) => (rank(t) < rank(best) ? t : best), 'E');
}

/** Joins the roster to its files and stops the build on unsafe or orphaned data. */
export async function getRoster() {
  const nikkes = await getCollection('nikkes');
  const files = new Map((await getCollection('commander')).map((f) => [f.id, f.data]));

  for (const id of files.keys()) {
    if (!nikkes.some((n) => n.id === id))
      throw new Error(`trivia/commander/${id}.json has no matching nikkes/${id}.json`);
  }

  return nikkes
    .map(({ id, data }) => {
      const { moments = [], checked = false } = files.get(id) ?? {};
      return { id, ...data, moments, tier: tierOf(moments, checked) };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export type RosterEntry = Awaited<ReturnType<typeof getRoster>>[number];
