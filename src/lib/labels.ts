export const TIERS = [
  { id: 'S', name: 'Slept together', note: 'Shown, stated or strongly implied' },
  { id: 'A', name: 'Kissed', note: 'On screen or stated' },
  { id: 'B', name: 'Confessed / dating', note: 'Clear romantic feelings' },
  { id: 'C', name: 'Close contact', note: 'Hugs, hand-holding, lap pillows' },
  { id: 'D', name: 'Just flirting', note: 'Teasing and innuendo only' },
  { id: 'E', name: 'Strictly business', note: 'Nothing verified happened' },
] as const;

export type TierId = (typeof TIERS)[number]['id'];

export const ACTS = {
  slept_together: { label: 'Slept together', tier: 'S' },
  kiss: { label: 'Kiss', tier: 'A' },
  romance: { label: 'Confession / date', tier: 'B' },
  close_contact: { label: 'Close contact', tier: 'C' },
  flirting: { label: 'Flirting', tier: 'D' },
} as const satisfies Record<string, { label: string; tier: TierId }>;

export const EVIDENCE = {
  shown: 'Shown',
  stated: 'Stated',
  implied: 'Implied',
  fan_theory: 'Fan theory',
} as const;

export const PLACES = {
  main_story: 'Main story',
  bond_story: 'Bond story',
  event_story: 'Event story',
  blabla: 'Blabla message',
  outpost: 'Outpost / lobby',
  costume_story: 'Costume story',
} as const;
