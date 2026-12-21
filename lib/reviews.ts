import { DEMO, seeded } from './demo';
import type { Listing, Score } from './planner';

// SAMPLE DATA. These ratings and reviews are invented so the app looks alive before members write real ones.
// Every one is shown with a "Sample" tag. Setting the GitHub variable NEXT_PUBLIC_DEMO to "off" removes all of it.
// Real ratings from members always replace the sample ones.
export type Review = { who: string; stars: number; text: string; when: string };
export type Rating = { value: number; count: number; sample: boolean };

const WHO = ['Aisha K.', 'Jordan M.', 'Priya S.', 'Marcus T.', 'Sofia R.', 'Harpreet S.', 'Liam W.', 'Zainab A.', 'Chen L.', 'Daniel O.', 'Maya P.', 'Tariq H.', 'Emily B.', 'Gurleen K.'];
const WHEN = ['2 days ago', '5 days ago', '1 week ago', '2 weeks ago', '3 weeks ago', 'last month'];
const TEXT: Record<Listing['type'], { good: string[]; mixed: string[] }> = {
  Food: {
    good: ['Came with friends on a Friday and got a table fast. Will be back.', 'Good for a casual dinner. Easy to find and a nice atmosphere.', 'Solid portions for the price. Worth a stop if you are nearby.', 'Cosy spot when you want something relaxed and quick.', 'Took my family and everyone found something they liked.', 'Friendly staff and the food came out hot.'],
    mixed: ['Tasty, but it got busy around 7 so go a bit earlier.', 'Good overall. Parking was tight on the weekend.'],
  },
  Activity: {
    good: ['Fun with a group. Easy to book and everyone got into it.', 'Great for a date or a birthday. We lost track of time.', 'Staff explained everything clearly, even for first timers.', 'Good value for a few hours with friends.', 'Went on a weeknight and it was nice and quiet.'],
    mixed: ['Loads of fun, but weekends fill up so book ahead.', 'A bit pricey, though we had a good time.'],
  },
  'Night out': {
    good: ['Good energy and a nice crowd. Went with friends and stayed late.', 'Great spot to start the night before heading somewhere else.', 'Easy place to meet up and the drinks were reasonably priced.', 'Lively without feeling crushed. Would go again.'],
    mixed: ['Fun night, but the line was long after 11 so go early.', 'Loud inside, which is part of the fun.'],
  },
  Shop: {
    good: ['Lots to browse and easy to spend an afternoon here.', 'Went on a sale weekend and found a few good deals.', 'Bright, clean and easy to get around.', 'Good mix of stores and places to eat.'],
    mixed: ['Busy on weekends. Weekday afternoons are calmer.', 'Parking fills up fast near closing time.'],
  },
};

const on = (l: Pick<Listing, 'kind'>) => DEMO && l.kind === 'place';
export function ratingOf(l: Pick<Listing, 'id' | 'kind'>, s?: Score): Rating | null {
  if (s?.score != null) return { value: s.score, count: s.raters, sample: false };
  if (!on(l)) return null;
  const r = seeded(`rating|${l.id}`);
  return { value: Math.round((3.7 + r() * 1.1) * 10) / 10, count: 8 + Math.floor(r() * 180), sample: true };
}

export function sampleReviews(l: Listing): Review[] {
  if (!on(l)) return [];
  const r = seeded(`reviews|${l.id}`);
  const pool = TEXT[l.type];
  const good = [...pool.good].sort(() => r() - 0.5);
  const names = [...WHO].sort(() => r() - 0.5);
  const when = [...WHEN].sort(() => r() - 0.5).slice(0, 3).sort((a, b) => WHEN.indexOf(a) - WHEN.indexOf(b));
  const mixed = pool.mixed[Math.floor(r() * pool.mixed.length)];
  return [{ stars: 5, text: good[0] }, { stars: 4, text: good[1] }, { stars: r() < 0.5 ? 4 : 3, text: mixed }].map((x, i) => ({ ...x, who: names[i], when: when[i] }));
}

export function sampleBreakdown(l: Pick<Listing, 'id' | 'kind'>): [string, number][] {
  if (!on(l)) return [];
  const r = seeded(`breakdown|${l.id}`);
  const v = () => Math.round((3.6 + r() * 1.2) * 10) / 10;
  return [['Overall', v()], ['Value', v()], ['Service', v()], ['Safety', v()], ['How crowded (1 empty, 5 packed)', Math.round((2 + r() * 2) * 10) / 10]];
}

/** $ to $$$$ from the listed price, or nothing if no price is listed. */
export const priceLevel = (l: Pick<Listing, 'price_from'>) => (l.price_from === null ? '' : l.price_from === 0 ? 'Free' : l.price_from < 15 ? '$' : l.price_from < 35 ? '$$' : l.price_from < 70 ? '$$$' : '$$$$');
/** Short tags built only from facts already on the listing. */
export const tagsOf = (l: Listing) => [...l.moods, ...l.good_for.map((g) => `Good for ${g.toLowerCase()}`), l.indoor ? 'Indoors' : 'Outdoors', ...(l.adult_only ? ['19+'] : [])];
