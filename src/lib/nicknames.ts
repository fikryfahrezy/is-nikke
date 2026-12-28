import { getRoster } from './commander';

/** The two plain answers. They go last on the page and are left out of the quiz. */
export const PLAIN = ['His name', 'Commander'];

export const label = (call: string) =>
  call.replace(/^\[name\]-(.+)/, 'His name + "$1"').replace('[name]', 'His name');

/** Every nickname with the characters who use it. */
export async function getNicknames() {
  const groups = new Map<string, { id: string; name: string }[]>();
  for (const { id, name, tracked, calls } of await getRoster()) {
    if (!tracked) continue;
    for (const call of (calls ?? []).map(label)) {
      groups.set(call, [...(groups.get(call) ?? []), { id, name }]);
    }
  }
  return [...groups]
    .map(([call, by]) => ({ call, by }))
    .sort((a, b) => PLAIN.indexOf(a.call) - PLAIN.indexOf(b.call) || a.call.localeCompare(b.call));
}
