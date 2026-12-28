import { getCollection, type CollectionEntry } from 'astro:content';
import { ACTS, TIERS, type TierId } from './labels';

export type Moment = CollectionEntry<'commander'>['data']['moments'][number];

/** The moments that decide the tier: verified ones, or unverified leads if there are none. */
export function deciding(moments: Moment[]): Moment[] {
  const evidence = moments.filter((m) => m.type !== 'fan_theory');
  const verified = evidence.filter((m) => m.verified);
  return verified.length > 0 ? verified : evidence;
}

const rank = (id: TierId) => TIERS.findIndex((t) => t.id === id);

export function tierOf(moments: Moment[]): TierId {
  return deciding(moments)
    .map((m): TierId => ACTS[m.act].tier)
    .reduce<TierId>((best, t) => (rank(t) < rank(best) ? t : best), 'E');
}

/** Joins the roster to its files and stops the build on unsafe or orphaned data. */
export async function getRoster() {
  const nikkes = await getCollection('nikkes');
  const files = new Map((await getCollection('commander')).map((f) => [f.id, f.data]));

  for (const id of files.keys()) {
    const nikke = nikkes.find((n) => n.id === id);
    if (!nikke) throw new Error(`trivia/commander/${id}.json has no matching nikkes/${id}.json`);
    if (!nikke.data.tracked)
      throw new Error(`${id} is not tracked, so trivia/commander/${id}.json must not exist`);
  }

  return nikkes
    .map(({ id, data }) => {
      const file = files.get(id);
      return {
        id,
        ...data,
        moments: file?.moments ?? [],
        // The tier rests on leads nobody has checked in the game yet
        unverified: !!file && deciding(file.moments).some((m) => !m.verified),
        // null = untracked or not reviewed yet
        tier: file ? tierOf(file.moments) : null,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export type RosterEntry = Awaited<ReturnType<typeof getRoster>>[number];
