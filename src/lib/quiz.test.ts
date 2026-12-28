import { expect, test } from 'bun:test';
import { makeQuiz } from './quiz';

const nicknames = [
  { call: 'Master', by: ['Ade', 'Neon', 'Soda'] },
  { call: 'Noob', by: ['Exia'] },
  { call: 'Honey', by: ['Viper', 'Papillon'] },
];
const everyone = ['Ade', 'Neon', 'Soda', 'Exia', 'Viper', 'Papillon', 'Rapi'];

test('every question has four different options and exactly one right answer', () => {
  for (let i = 0; i < 500; i++) {
    const quiz = makeQuiz(nicknames, everyone, 3);
    expect(new Set(quiz.map((q) => q.call)).size).toBe(3);
    for (const q of quiz) {
      const by = nicknames.find((n) => n.call === q.call)!.by;
      expect(new Set(q.options).size).toBe(4);
      expect(q.options.filter((o) => by.includes(o))).toEqual([q.answer]);
    }
  }
});

test('asks no more questions than requested', () => {
  expect(makeQuiz(nicknames, everyone, 2)).toHaveLength(2);
});
