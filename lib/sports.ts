import type { Listing } from './planner';

export type Sport = { id: string; label: string; words: string[]; hue: [string, string] };
export const SPORTS: Sport[] = [
  { id: 'hockey', label: 'Ice hockey', words: ['hockey', 'arena', 'ice complex', 'ice sports', 'sportsplex'], hue: ['#2B6CB0', '#63B3ED'] },
  { id: 'skating', label: 'Skating & winter', words: ['skating', 'ice rink', 'rink', 'toboggan', 'ski', 'ice dreams'], hue: ['#0987A0', '#9DECF9'] },
  { id: 'futsal', label: 'Futsal & soccer', words: ['futsal', 'soccer', 'football', 'turf', 'sports dome', 'dome', 'indoor field'], hue: ['#2F855A', '#9AE6B4'] },
  { id: 'cricket', label: 'Cricket', words: ['cricket'], hue: ['#C05621', '#F6AD55'] },
  { id: 'basketball', label: 'Basketball', words: ['basketball', 'hoops', 'courts'], hue: ['#DD6B20', '#FBD38D'] },
  { id: 'pickleball', label: 'Pickleball', words: ['pickleball', 'pickle', 'racquet', 'racket', 'badminton', 'tennis', 'squash'], hue: ['#6B46C1', '#D6BCFA'] },
  { id: 'bowling', label: 'Bowling', words: ['bowl', 'lanes'], hue: ['#C53030', '#FEB2B2'] },
  { id: 'outdoors', label: 'Outdoors', words: ['park', 'trail', 'conservation', 'lake', 'beach', 'waterfront', 'valley', 'ravine', 'greenhouse', 'golf', 'mini golf', 'skate park', 'climb', 'rec centre', 'recreation'], hue: ['#276749', '#C6F6D5'] },
];
const has = (t: string, ws: string[]) => ws.some((w) => t.includes(w));

/** Which sports a real listing fits, judged from its name and price note. Empty means it is not a sports place. */
export function sportsOf(l: Pick<Listing, 'name' | 'price_note' | 'type' | 'kind'>): string[] {
  if (l.kind !== 'place' || l.type !== 'Activity') return [];
  const t = `${l.name} ${l.price_note ?? ''}`.toLowerCase();
  const notPlay = /cinema|\bmall\b|centre mall|plaza|college|museum|hall of fame|gallery|\bcentre\b(?!.*(ice|rink|arena|sport))/.test(t);
  if (/hall of fame|museum/.test(t)) return [];
  return SPORTS.filter((s) => !(s.id === 'outdoors' && notPlay) && has(t, s.words)).map((s) => s.id);
}
