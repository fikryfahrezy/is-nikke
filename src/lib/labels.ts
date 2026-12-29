export const TIERS = [
  { id: 'S', name: 'Slept together' },
  { id: 'A', name: 'Kissed' },
  { id: 'B', name: 'Confessed / dating' },
  { id: 'C', name: 'Close contact' },
  { id: 'D', name: 'Just flirting' },
  { id: 'E', name: 'Strictly business' },
  // No moments recorded and not marked as checked, so she isn't ranked.
  { id: '?', name: 'Unlisted' },
] as const;

export type TierId = (typeof TIERS)[number]['id'];

export const ACTS = {
  slept_together: { label: 'Slept together', tier: 'S' },
  kiss: { label: 'Kiss', tier: 'A' },
  romance: { label: 'Confession / date', tier: 'B' },
  close_contact: { label: 'Close contact', tier: 'C' },
  flirting: { label: 'Flirting', tier: 'D' },
} as const satisfies Record<string, { label: string; tier: TierId }>;

export const CAUSES = {
  hostage: 'Taken hostage',
  shot: 'Shot',
  drugged: 'Drugged or poisoned',
  hurt: 'Beaten up',
  collapsed: 'Collapsed',
  own_fault: 'His own fault',
} as const;

export const EVIDENCE = {
  shown: 'Shown',
  stated: 'Stated',
  implied: 'Implied',
  fan_theory: 'Fan theory',
} as const;

export const PLACES = {
  main_story: 'Main story',
  bond_story: 'Bond story',
  favorite_item: 'Favorite Item story',
  event_story: 'Event story',
  blabla: 'Blabla message',
  outpost: 'Outpost / lobby',
  costume_story: 'Costume story',
} as const;
