export interface Nickname { call: string; by: string[] }
export interface Question { call: string; answer: string; options: string[] }

export function shuffle<T>(list: readonly T[], random = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Picks nicknames, each with one right answer and three characters who never use it. */
export function makeQuiz(nicknames: Nickname[], everyone: string[], count = 10, random = Math.random): Question[] {
  return shuffle(nicknames, random).slice(0, count).map(({ call, by }) => {
    const answer = shuffle(by, random)[0]!;
    const wrong = shuffle(everyone.filter((n) => !by.includes(n)), random).slice(0, 3);
    return { call, answer, options: shuffle([answer, ...wrong], random) };
  });
}
