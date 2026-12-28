export interface Item { prompt: string; by: string[] }
export interface Question { prompt: string; answer: string; options: string[] }

export function shuffle<T>(list: readonly T[], random = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Picks items, each with one right answer and three characters it isn't true of. */
export function makeQuiz(items: Item[], everyone: string[], count = 10, random = Math.random): Question[] {
  return shuffle(items, random).slice(0, count).map(({ prompt, by }) => {
    const answer = shuffle(by, random)[0]!;
    const wrong = shuffle(everyone.filter((n) => !by.includes(n)), random).slice(0, 3);
    return { prompt, answer, options: shuffle([answer, ...wrong], random) };
  });
}
