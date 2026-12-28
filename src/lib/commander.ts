import { getCollection, type CollectionEntry } from 'astro:content';
import { ACTS, TIERS, type TierId } from './labels';

export type Moment = CollectionEntry<'commander'>['data']['moments'][number];

/** Only verified moments with real evidence affect the tier. */
export const counts = (m: Moment) => m.verified && m.type !== 'fan_theory';

/** Waiting for someone to check the scene in the game. */
export const awaiting = (m: Moment) => !m.verified && m.type !== 'fan_theory';

const rank = (id: TierId) => TIERS.findIndex((t) => t.id === id);

export function tierOf(moments: Moment[]): TierId {
  return moments
    .filter(counts)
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
      // Unchecked leads must not read as "nothing happened"
      const pending = !!file && !file.moments.some(counts) && file.moments.some(awaiting);
      return {
        id,
        ...data,
        moments: file?.moments ?? [],
        pending,
        // null = untracked, not reviewed yet, or pending
        tier: file && !pending ? tierOf(file.moments) : null,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export type RosterEntry = Awaited<ReturnType<typeof getRoster>>[number];
