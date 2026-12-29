import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { ACTS, CAUSES, EVIDENCE, PLACES } from './lib/labels';

const keys = <T extends Record<string, unknown>>(o: T) =>
  Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

const nikkes = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/nikkes' }),
  schema: z.strictObject({
    name: z.string().min(1),
    squad: z.string().optional(),
    manufacturer: z.string().optional(),
    weapon: z.string().optional(),
    // What she calls the Commander. "[name]" stands for the player's own name.
    calls: z.array(z.string().min(1)).min(1).optional(),
    placeholder: z.boolean().default(false),
  }),
});

const source = z
  .strictObject({
    kind: z.enum(['in_game', 'wiki', 'video', 'other']),
    ref: z.string().min(1),
    url: z.url({ protocol: /^https?$/ }).optional(),
    accessed: z.iso.date().optional(),
  })
  .refine((s) => s.kind === 'in_game' || s.url, 'Sources outside the game need a url');

const commander = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/trivia/commander' }),
  schema: z.strictObject({
    // True once her stories were checked. With no moments, that means "Strictly business".
    checked: z.boolean().default(false),
    moments: z.array(
      z.strictObject({
        act: z.enum(keys(ACTS)),
        type: z.enum(keys(EVIDENCE)),
        where: z.enum(keys(PLACES)),
        location: z.string().min(1),
        summary: z.string().min(1).max(280),
        condition: z.string().optional(),
        spoiler: z.boolean().default(true),
        sources: z.array(source).min(1, 'Every moment needs a source'),
      }),
    ),
  }),
});

const injuries = defineCollection({
  loader: file('./src/content/trivia/injuries.json'),
  schema: z.strictObject({
    id: z.string(),
    cause: z.enum(keys(CAUSES)),
    // Character ids, or plain text such as "Himself".
    by: z.array(z.string().min(1)).min(1),
    summary: z.string().min(1).max(160),
    where: z.enum(keys(PLACES)),
    location: z.string().min(1),
    out_cold: z.boolean(),
    spoiler: z.boolean(),
    source,
  }),
});

const chapters = defineCollection({
  loader: file('./src/content/trivia/chapters.json'),
  schema: z.strictObject({
    id: z.string().regex(/^\d+$/),
    title: z.string().min(1),
    summary: z.string().min(1).max(700),
    // Character ids, or plain text for anyone without a page.
    characters: z.array(z.string().min(1)).min(1),
    source: z.url({ protocol: /^https$/ }),
  }),
});

export const collections = { nikkes, commander, injuries, chapters };
