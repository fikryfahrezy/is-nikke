import { expect, test } from 'bun:test';
import { makeQuiz } from './quiz';

const items = [
  { prompt: 'Master', by: ['Ade', 'Neon', 'Soda'] },
  { prompt: 'Noob', by: ['Exia'] },
  { prompt: 'Honey', by: ['Viper', 'Papillon'] },
];
const everyone = ['Ade', 'Neon', 'Soda', 'Exia', 'Viper', 'Papillon', 'Rapi'];

test('every question has four different options and exactly one right answer', () => {
  for (let i = 0; i < 500; i++) {
    const quiz = makeQuiz(items, everyone, 3);
    expect(new Set(quiz.map((q) => q.prompt)).size).toBe(3);
    for (const q of quiz) {
      const by = items.find((n) => n.prompt === q.prompt)!.by;
      expect(new Set(q.options).size).toBe(4);
      expect(q.options.filter((o) => by.includes(o))).toEqual([q.answer]);
    }
  }
});

test('asks no more questions than requested', () => {
  expect(makeQuiz(items, everyone, 2)).toHaveLength(2);
});
