export const AREAS = ['Brampton', 'Mississauga', 'Toronto', 'Vaughan'] as const;
export type Area = (typeof AREAS)[number];
export type Listing = {
  id: string; kind: 'place' | 'event'; name: string; city: Area; address: string;
  type: 'Food' | 'Activity' | 'Night out' | 'Shop'; moods: string[]; good_for: string[];
  price_from: number | null; price_note: string; indoor: boolean; adult_only: boolean;
  event_date: string | null; occasion: string | null; music?: string | null; lineup?: string | null; source_url: string; checked_on: string | null;
  status: 'live' | 'hidden';
};
export type Score = { listing_id: string; raters: number; ratings: number; latest: string; score: number | null;
  value_score: number | null; service: number | null; safety: number | null; crowd: number | null };

export type Answers = { area: Area; who: string; type: Listing['type']; mood: string; budget: number; go: string; badWeather: boolean; adult: boolean };

// Rough planning estimates, not live traffic. Phase 2 swaps in a maps service.
const DRIVE: Record<Area, number[]> = { Brampton: [15, 25, 45, 30], Mississauga: [25, 15, 35, 35], Toronto: [45, 35, 20, 35], Vaughan: [30, 35, 35, 15] };
export const travelMinutes = (a: Area, b: Area, go: string) => DRIVE[a][AREAS.indexOf(b)] * (go === 'Transit' ? 2 : 1);
export const TRAVEL_COST: Record<string, number> = { Car: 8, Transit: 8, Rideshare: 25, Walk: 0 };
// Used only when a venue has no listed price. Always shown as a guess.
const GUESS = { Food: 25, Activity: 30, 'Night out': 35, Shop: 30 };
export const cost = (l: Listing) => l.price_from ?? GUESS[l.type];

export function candidates(all: Listing[], a: Answers, scores: Record<string, Score> = {}, today = new Date().toLocaleDateString('en-CA')) {
  const cap = a.budget - (TRAVEL_COST[a.go] ?? 0);
  const rank = (l: Listing) =>
    (l.type === a.type ? 3 : 0) + (l.moods.includes(a.mood) ? 2 : 0) + (l.good_for.includes(a.who) ? 2 : 0) +
    (scores[l.id]?.score ?? 0) / 5 - travelMinutes(a.area, l.city, a.go) / 30;
  return all
    .filter((l) => l.status === 'live' && cost(l) <= cap && (a.adult || !l.adult_only) &&
      (!a.badWeather || l.indoor) && (!l.event_date || l.event_date === today) &&
      (a.go !== 'Walk' || l.city === a.area) && travelMinutes(a.area, l.city, a.go) <= (a.go === 'Transit' ? 80 : 45))
    .sort((x, y) => rank(y) - rank(x) || x.name.localeCompare(y.name));
}

const near = (x: Listing, y: Listing, a: Answers) => travelMinutes(x.city, y.city, a.go) <= (a.go === 'Transit' ? 50 : 30);

/** Up to 3 stops: best match first, then different kinds of stop that fit the budget and are close together. */
export function buildPlan(pool: Listing[], a: Answers, max = 3): Listing[] {
  const cap = a.budget - (TRAVEL_COST[a.go] ?? 0);
  const stops: Listing[] = [];
  let spent = 0;
  for (const sameTypeAllowed of [false, true]) {
    for (const l of pool) {
      if (stops.length >= max) return stops;
      if (stops.includes(l) || spent + cost(l) > cap) continue;
      if (stops.some((s) => !near(s, l, a))) continue;
      if (!sameTypeAllowed && stops.some((s) => s.type === l.type)) continue;
      stops.push(l);
      spent += cost(l);
    }
    if (stops.length >= 2) break; // only repeat a type if we couldn't make a plan without it
  }
  return stops;
}

export function swapStop(pool: Listing[], stops: Listing[], i: number, a: Answers, skipped: string[]): Listing | null {
  const cap = a.budget - (TRAVEL_COST[a.go] ?? 0);
  const others = stops.filter((_, k) => k !== i);
  const spent = others.reduce((n, s) => n + cost(s), 0);
  return pool.find((l) => !stops.includes(l) && !skipped.includes(l.id) && spent + cost(l) <= cap && others.every((s) => near(s, l, a))) ?? null;
}
