import { DEMO, seeded, torontoNow } from './demo';
import type { Listing } from './planner';

// SAMPLE DATA. These "right now" numbers are pretend: a believable pattern for each kind of place by hour and weekday,
// the same for everyone. Every screen that shows them says "Sample". NEXT_PUBLIC_DEMO=off removes them.
type T = Listing['type'];
type P = Pick<Listing, 'id' | 'type'>;
export const CROWD_WORD = ['', 'Empty', 'Quiet', 'Buzzing', 'Busy', 'Packed'];

// Rough opening windows by kind of place, not any venue's real hours. 26 means 2 AM.
const OPEN: Record<T, [number, number]> = { Food: [11, 23], Activity: [11, 22], 'Night out': [17, 26], Shop: [10, 21] };
const PEAKS: Record<T, [number, number][]> = { Food: [[12.5, 2.4], [18.5, 3.6]], Activity: [[15, 2.2], [19.5, 3.4]], 'Night out': [[23.5, 3.8]], Shop: [[14.5, 3.4]] };
const DAY_BUMP: Record<T, number[]> = { // Sunday to Saturday
  Food: [0.4, -0.2, -0.2, 0, 0.1, 0.6, 0.8], Activity: [0.5, -0.4, -0.3, -0.1, 0.2, 0.7, 1], 'Night out': [-0.8, -0.9, -0.6, -0.1, 0.5, 1.3, 1.5], Shop: [0.5, -0.3, -0.3, -0.2, 0.1, 0.5, 0.9],
};
const WAIT: Record<T, number[]> = { Food: [0, 0, 0, 10, 20, 35], Activity: [0, 0, 0, 5, 15, 30], 'Night out': [0, 0, 0, 5, 20, 40], Shop: [0, 0, 0, 3, 8, 15] };

const slot = (t: T, h: number) => (OPEN[t][1] > 24 && h < 6 ? h + 24 : h);
export const isOpen = (t: T, hour: number) => { const x = slot(t, Math.floor(((hour % 24) + 24) % 24)); return x >= OPEN[t][0] && x < OPEN[t][1]; };
export const hourLabel = (h: number) => `${(h % 24) % 12 || 12} ${(h % 24) < 12 ? 'AM' : 'PM'}`;

/** 1 (empty) to 5 (packed) for that hour, or null when it is probably closed. */
export function crowdAt(l: P, hour: number, weekday = torontoNow().getDay()): number | null {
  if (!DEMO) return null;
  const h = Math.floor(((hour % 24) + 24) % 24);
  if (!isOpen(l.type, h)) return null;
  const x = slot(l.type, h) + 0.5;
  const pop = 0.45 + seeded(l.id)() * 0.75; // some places are simply more popular than others
  let v = 0.5 + DAY_BUMP[l.type][weekday];
  for (const [p, a] of PEAKS[l.type]) v += pop * a * Math.exp(-((x - p) ** 2) / (l.type === 'Night out' ? 3.5 : 5));
  return Math.min(5, Math.max(1, Math.round(v)));
}

export type Pulse = { open: boolean; crowd: number | null; vibe: number | null; wait: number | null; trend: string; best: string; reports: number; minutes: number };

export function placePulse(l: P): Pulse | null {
  if (!DEMO) return null;
  const now = torontoNow(), h = now.getHours() + now.getMinutes() / 60, wd = now.getDay();
  const crowd = crowdAt(l, h, wd);
  const r = seeded(`${l.id}|${now.toDateString()}|${now.getHours()}`);
  // quietest open hour from now to closing, or across the whole day when closed
  const [open, close] = OPEN[l.type];
  const from = crowd === null ? open : Math.floor(h);
  let best = { hr: from, c: 9 };
  for (let hr = from; hr < close; hr++) { const c = crowdAt(l, hr, wd); if (c !== null && c < best.c) best = { hr, c }; }
  const bestText = best.c === 9 ? '' : hourLabel(best.hr);
  if (crowd === null) return { open: false, crowd: null, vibe: null, wait: null, trend: '', best: bestText, reports: 0, minutes: 0 };
  const next = crowdAt(l, h + 1.5, wd) ?? crowd;
  return {
    open: true, crowd, vibe: Math.min(5, Math.round((2.7 + crowd * 0.35 + r() * 0.9) * 10) / 10), wait: WAIT[l.type][crowd],
    trend: next > crowd ? 'Getting busier' : next < crowd ? 'Quieting down' : 'Steady', best: bestText, reports: 2 + Math.floor(r() * 14), minutes: 3 + Math.floor(r() * 40),
  };
}

export function dayCurve(l: P): { h: number; c: number }[] {
  const [open, close] = OPEN[l.type], wd = torontoNow().getDay();
  return Array.from({ length: close - open }, (_, i) => ({ h: open + i, c: crowdAt(l, open + i, wd) ?? 1 }));
}
