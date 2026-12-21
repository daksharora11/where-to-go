// The recommendation engine. Runs in the browser, costs nothing, and can explain every choice.
import { AREAS, travelMinutes, TRAVEL_COST, type Area, type Listing, type Score } from './planner';
import { OUTLETS, sampleParties, DEMO, seeded, torontoNow } from './demo';
import { CROWD, type Live } from './live';
import { crowdAt, placePulse, CROWD_WORD } from './pulse';
import { localityOf } from './localities';
import { SPORT_EVENTS } from './sports-events';

export type Kind = 'food' | 'dessert' | 'activity' | 'outdoor' | 'night' | 'shop' | 'party';
export type Option = {
  id: string; name: string; city: string; kind: Kind; moods: string[]; goodFor: string[]; price: number; priceKnown: boolean;
  rail?: string; loc?: string; crowdAt?: (hour: number) => number | null; indoor: boolean; adult: boolean; times: Time[]; crowd: number | null; crowdSample: boolean; rating: number | null; ratingSample: boolean; href: string; talk: boolean;
};
export type Time = 'Afternoon' | 'Evening' | 'Late night';
export type Ask = {
  area: Area; who: 'Solo' | 'Date' | 'Friends' | 'Family'; wants: Kind[]; mood: string; budget: number; go: string; time: Time;
  stops: number; crowdWish: 'Any' | 'Quiet' | 'Buzzing'; sameCity?: boolean; indoorOnly: boolean; noDrinking: boolean; adult: boolean; avoid: Kind[];
};
export type Stop = Option & { why: string[]; at: string; legMin?: number; rush?: boolean; walk?: boolean; crowdThen?: number | null };
export type Plan = { title: string; note: string; stops: Stop[]; total: number; story?: string };

const DRIVE_EXTRA: Record<string, number[]> = { 'Halton Hills': [25, 30, 50, 40] };
export const minutes = (from: Area | string, to: string, go: string) => {
  const extra = DRIVE_EXTRA[to] ?? DRIVE_EXTRA[from];
  if (!extra) return travelMinutes(from as Area, to as Area, go);
  const other = DRIVE_EXTRA[to] ? from : to;
  return (other === 'Halton Hills' ? 10 : extra[AREAS.indexOf(other as Area)]) * (go === 'Transit' ? 2 : 1);
};

const KIND_BY_NAME: [RegExp, Kind][] = [[/demetres/i, 'dessert'], [/park$|distillery/i, 'outdoor']];
const kindOf = (l: Listing): Kind =>
  KIND_BY_NAME.find(([re]) => re.test(l.name))?.[1] ?? (l.type === 'Food' ? 'food' : l.type === 'Night out' ? 'night' : l.type === 'Shop' ? 'shop' : 'activity');
const GUESS: Record<Kind, number> = { food: 28, dessert: 18, activity: 30, outdoor: 10, night: 35, shop: 30, party: 25 };
const TIMES: Record<Kind, Time[]> = { food: ['Afternoon', 'Evening', 'Late night'], dessert: ['Afternoon', 'Evening', 'Late night'], activity: ['Afternoon', 'Evening'],
  outdoor: ['Afternoon', 'Evening'], night: ['Evening', 'Late night'], shop: ['Afternoon', 'Evening'], party: ['Late night', 'Evening'] };
const HOUR: Record<Time, number> = { Afternoon: 14, Evening: 18, 'Late night': 22 };

export function buildOptions(listings: Listing[], scores: Record<string, Score>, live: (t: string) => Live | null): Option[] {
  const today = new Date().toLocaleDateString('en-CA');
  const rating = (id: string, real: number | null | undefined) => {
    if (real != null) return { rating: real, ratingSample: false };
    return DEMO ? { rating: Math.round((3.4 + seeded(id)() * 1.5) * 10) / 10, ratingSample: true } : { rating: null, ratingSample: false };
  };
  const crowdOf = (target: string) => { const l = live(target); return { crowd: l?.crowd ?? null, crowdSample: !!l?.sample }; };
  const places = listings.filter((l) => l.status === 'live' && (!l.event_date || l.event_date === today)).map((l): Option => {
    const kind = l.kind === 'event' ? 'party' : kindOf(l);
    return { id: l.id, name: l.name, city: l.city, kind, moods: l.moods, goodFor: l.good_for, price: l.price_from ?? GUESS[kind], priceKnown: l.price_from !== null,
      indoor: l.indoor, adult: l.adult_only || kind === 'party', times: TIMES[kind], ...rating(l.id, scores[l.id]?.score),
      ...(l.kind === 'event' ? crowdOf(`party:${l.id}`) : { crowd: placePulse(l)?.crowd ?? null, crowdSample: DEMO }),
      ...(l.kind === 'place' ? { loc: ((x) => (x.id.startsWith('more-') ? undefined : x.name))(localityOf(l)), crowdAt: (h: number) => crowdAt(l, h) } : {}),
      href: l.kind === 'event' ? `/spot/?id=party:${l.id}` : `/place/?id=${l.id}`, talk: ['food', 'dessert', 'outdoor'].includes(kind) || /cafe|snakes|pottery/i.test(l.name) };
  });
  const malls = OUTLETS.map((o): Option => ({ id: `shop:${o.id}`, name: o.name, city: o.city, kind: 'shop', moods: o.id === 'yorkdale' ? ['Fancy', 'New'] : ['Chill', 'New'], goodFor: ['Solo', 'Friends', 'Family', 'Date'],
    price: 40, priceKnown: false, rail: o.rail, indoor: o.indoor, adult: false, times: TIMES.shop, ...crowdOf(`shop:${o.id}`), rating: null, ratingSample: false, href: `/spot/?id=shop:${o.id}`, talk: true }));
  const parties = sampleParties().filter((p) => p.date === today).map((p): Option => ({ id: `party:${p.id}`, name: p.name, city: p.city, kind: 'party', moods: [p.vibe], goodFor: ['Friends', 'Date', 'Solo'],
    price: p.price, priceKnown: true, indoor: true, adult: true, times: TIMES.party, ...crowdOf(`party:${p.id}`), rating: null, ratingSample: false, href: `/spot/?id=party:${p.id}`, talk: false }));
  // Real sports events on today: tournaments and free events that run today, and one-off spectator dates.
  const sports = SPORT_EVENTS.filter((e) => (e.kind === 'Tournament' || e.kind === 'Free') ? e.start <= today && (e.end ?? e.start) >= today : e.kind === 'Watch' && e.start === today)
    .map((e): Option => { const kind: Kind = e.sports.includes('skating') ? 'outdoor' : 'activity';
      return { id: `sport:${e.id}`, name: e.name, city: e.city, kind, moods: ['Hype', 'New'], goodFor: ['Friends', 'Family', 'Solo', 'Date'], price: e.kind === 'Free' ? 0 : 20, priceKnown: e.kind === 'Free',
        indoor: !e.sports.includes('skating') || /indoor/i.test(e.name), adult: false, times: TIMES[kind], crowd: null, crowdSample: false, rating: null, ratingSample: false, href: `/sports/#${e.id}`, talk: false }; });
  return [...places, ...malls, ...parties, ...sports];
}

/** Pulls wishes out of a free-text request. Unknown words are ignored. */
export function readRequest(text: string): Partial<Ask> {
  const t = text.toLowerCase(), out: Partial<Ask> = {};
  // Whole words only, so "busy" is not read as "bus" and "great" is not read as "eat".
  const has = (re: RegExp) => new RegExp(`\\b(?:${re.source})\\b`).test(t);
  const money = t.match(/\$\s?(\d{2,3})|\b(?:under|below|max)\s+(\d{2,3})\b/);
  if (money) out.budget = Number(money[1] ?? money[2]); else if (has(/cheap|broke|on a budget|student/)) out.budget = 40; else if (has(/splurge|fancy|anniversary|treat/)) out.budget = 150;
  const area = AREAS.find((a) => t.includes(a.toLowerCase())); if (area) out.area = area;
  if (has(/date|girlfriend|boyfriend|partner|anniversary/)) out.who = 'Date'; else if (has(/friends|boys|girls|group|crew/)) out.who = 'Friends'; else if (has(/family|parents|kids|mom|dad/)) out.who = 'Family'; else if (has(/solo|alone|by myself/)) out.who = 'Solo';
  const wants: Kind[] = [], avoid: Kind[] = [];
  const want = (re: RegExp, k: Kind) => { if (!has(re)) return; (new RegExp(`\\b(?:no|not|without|skip|hate)\\s+(?:a |the |any )?(?:${re.source})\\b`).test(t) ? avoid : wants).push(k); };
  want(/food|eat|eating|dinner|lunch|hungry/, 'food'); want(/desserts?|sweets?|ice cream|cake/, 'dessert'); want(/bowling|escape room|axe|games?|activity|arcade|golf|pottery/, 'activity');
  want(/walk|outdoors?|outside|park/, 'outdoor'); want(/bars?|drinks?|karaoke|night out/, 'night'); want(/shop|shopping|mall|outlets?|sales?/, 'shop'); want(/party|parties|club|clubbing|dance|dancing|dj/, 'party');
  if (wants.length) out.wants = wants; if (avoid.length) out.avoid = avoid;
  if (has(/chill|relaxed|relaxing|low.?key|calm/)) out.mood = 'Chill'; else if (has(/hype|turn up|wild|high energy|lit/)) out.mood = 'Hype'; else if (has(/fancy|classy|dress up|romantic/)) out.mood = 'Fancy'; else if (has(/new|different|unique|bored/)) out.mood = 'New';
  if (has(/quiet|not (?:too )?(?:busy|crowded)|avoid(?:ing)? crowds|talk/)) out.crowdWish = 'Quiet'; else if (has(/busy|packed|lively|buzzing/)) out.crowdWish = 'Buzzing';
  if (has(/indoors?|inside|cold|snow|snowing|rain|raining/)) out.indoorOnly = true;
  if (has(/no (?:drinking|alcohol|bars)|sober|don'?t drink/)) out.noDrinking = true;
  if (has(/after midnight|late night/)) out.time = 'Late night'; else if (has(/afternoon|daytime|lunch/)) out.time = 'Afternoon'; else if (has(/evening|dinner|tonight/)) out.time = 'Evening';
  if (has(/transit|bus|subway|no car/)) out.go = 'Transit'; else if (has(/uber|lyft|rideshare|taxi/)) out.go = 'Rideshare';
  if (has(/quick|one (?:thing|place)/)) out.stops = 1; else if (has(/whole (?:day|night)|all (?:day|night)/)) out.stops = 3;
  return out;
}

export function allowed(o: Option, a: Ask) {
  return (a.adult || !o.adult) && (!a.indoorOnly || o.indoor) && (!a.noDrinking || (o.kind !== 'night' && o.kind !== 'party')) && !a.avoid.includes(o.kind) &&
    o.times.includes(a.time) && (a.time !== 'Late night' || o.city === a.area || (a.go !== 'Transit' && minutes(a.area, o.city, a.go) <= 25)) && (a.go !== 'Walk' || o.city === a.area) && (!a.sameCity || o.city === a.area) && minutes(a.area, o.city, a.go) <= (a.go === 'Transit' ? 80 : 45) &&
    o.price <= a.budget - (TRAVEL_COST[a.go] ?? 0);
}

export function score(o: Option, a: Ask, liked: Record<string, number>) {
  const why: string[] = [];
  let s = 0;
  if (a.wants.includes(o.kind)) { s += 6; why.push(`You asked for ${o.kind === 'night' ? 'a night out' : o.kind === 'shop' ? 'shopping' : o.kind === 'outdoor' ? 'time outside' : o.kind}`); }
  if (o.moods.includes(a.mood)) { s += 3; why.push(`${a.mood} mood`); }
  if (o.goodFor.includes(a.who)) { s += 2; why.push(a.who === 'Solo' ? 'Fine to do alone' : `Works for ${a.who === 'Date' ? 'a date' : a.who.toLowerCase()}`); }
  else s -= 2;
  if (a.who === 'Date' && o.talk) { s += 1; why.push('Easy to talk'); }
  const crowd = o.crowdAt ? o.crowdAt(HOUR[a.time]) : o.crowd;
  if (crowd !== null && a.crowdWish !== 'Any') {
    const good = a.crowdWish === 'Quiet' ? crowd <= 2.5 : crowd >= 3;
    s += good ? 3 : -3;
    if (good) why.push(`${CROWD[Math.round(crowd)]} ${o.crowdAt ? `around ${clock(HOUR[a.time]).replace(':00', '')}` : 'right now'}${o.crowdSample ? ' (sample)' : ''}`);
  }
  if (o.rating !== null) { s += (o.rating - 3) * (o.ratingSample ? 0.4 : 1.5); if (!o.ratingSample && o.rating >= 4) why.push(`Rated ${o.rating}`); }
  const mins = minutes(a.area, o.city, a.go);
  s -= mins / 15;
  if (a.go === 'Transit' && o.rail) { s += 1.5; why.push('Right on the subway'); }
  if (mins <= 20 * (a.go === 'Transit' ? 2 : 1)) why.push(`About ${mins} min away`);
  s += Math.max(-3, Math.min(3, liked[o.kind] ?? 0));
  return { s, why };
}

const ORDER: Kind[] = ['shop', 'outdoor', 'activity', 'food', 'dessert', 'night', 'party'];
const clock = (h: number) => { const m = Math.round((h % 1) * 60 / 15) * 15; const hh = Math.floor(h) + (m === 60 ? 1 : 0); return `${hh % 12 || 12}:${String(m % 60).padStart(2, '0')} ${hh % 24 < 12 ? 'AM' : 'PM'}`; };

// Weekday rush hours on the 401, 410 and QEW. A rough rule, not live traffic.
const isRush = (h: number, weekday: number) => weekday >= 1 && weekday <= 5 && ((h >= 7 && h < 9.5) || (h >= 15.5 && h < 19));

export function finish(picks: (Option & { why: string[] })[], a: Ask, title: string, note: string): Plan {
  let h = HOUR[a.time], anyRush = false;
  const weekday = torontoNow().getDay();
  const stops = picks.map((p, i) => {
    let legMin: number | undefined, rush = false, walk = false;
    if (i) {
      h += 1.5;
      legMin = minutes(picks[i - 1].city, p.city, a.go);
      if (p.loc && p.loc === picks[i - 1].loc) { legMin = 5; walk = true; }
      rush = a.go !== 'Transit' && !walk && picks[i - 1].city !== p.city && isRush(h, weekday);
      if (rush) { legMin = Math.round(legMin * 1.5); anyRush = true; }
      h += legMin / 60;
    }
    return { ...p, at: clock(h), legMin, rush, walk, crowdThen: p.crowdAt ? p.crowdAt(h) : null };
  });
  const last = stops[stops.length - 1];
  const late = last && h >= 22 && minutes(a.area, last.city, a.go) > 25;
  const busy = a.crowdWish === 'Quiet' && stops.some((s) => (s.crowdThen ?? 0) >= 4);
  const extra = [busy ? 'Nothing calmer fits at that hour. A different time of day would be quieter.' : '', anyRush ? 'Expect heavy traffic between stops at rush hour.' : '', late ? 'This ends late and far from where you start, so plan your ride home.' : ''].filter(Boolean).join(' ');
  const total = Math.round(picks.reduce((n, p) => n + p.price, 0) + (TRAVEL_COST[a.go] ?? 0));
  return { title, note: extra ? `${note} ${extra}` : note, stops, total, story: story(stops, total) };
}

/** Reads the plan out loud in plain sentences, using only facts we have (times, walks, crowd, rating). */
export function story(stops: Stop[], total: number): string {
  const bits = stops.map((s, i) => {
    const where = s.loc ?? s.city;
    const crowd = s.crowdThen ? ` It should be ${CROWD_WORD[s.crowdThen].toLowerCase()} by then${s.crowdAt ? ' (sample)' : ''}.` : '';
    const rated = s.rating !== null && !s.ratingSample && s.rating >= 4 ? ` Members rate it ${s.rating}.` : '';
    const lead = i === 0 ? `Start at ${s.name} in ${where} around ${s.at}.`
      : s.walk ? `Then it is a short walk to ${s.name}, still in ${where}, around ${s.at}.`
      : `Then head to ${s.name} in ${where}, about ${s.legMin} minutes away, around ${s.at}.`;
    return `${lead}${crowd}${rated}`;
  });
  return `${bits.join(' ')} Roughly $${total} each.`;
}

/** Three different plans: best fit, lightest on the wallet, and something off your usual path. */
export function makePlans(options: Option[], a: Ask, liked: Record<string, number> = {}, skip: string[] = []): Plan[] {
  const cap = a.budget - (TRAVEL_COST[a.go] ?? 0);
  let ranked = options.filter((o) => allowed(o, a) && !skip.includes(o.id)).map((o) => ({ ...o, ...score(o, a, liked) })).sort((x, y) => y.s - x.s || x.name.localeCompare(y.name));
  // "Quiet" is a rule, not a nudge: drop places expected to be busy at that hour, as long as enough calmer ones remain.
  const hourNow = HOUR[a.time];
  const crowdFor = (o: Option) => (o.crowdAt ? o.crowdAt(hourNow) : o.crowd);
  if (a.crowdWish === 'Quiet') { const need = Math.max(2, a.stops); for (const max of [2, 3]) { const calm = ranked.filter((o) => (crowdFor(o) ?? 0) <= max); if (calm.length >= need) { ranked = calm; break; } } }
  const used = new Set<string>();
  const assemble = (order: typeof ranked) => {
    const picks: typeof ranked = [];
    let spent = 0;
    const fits = (o: (typeof ranked)[number]) => !picks.includes(o) && spent + o.price <= cap && !picks.some((p) => p.kind === o.kind) &&
      picks.every((p) => minutes(p.city, o.city, a.go) <= (a.go === 'Transit' ? 50 : 30));
    const take = (o: (typeof ranked)[number] | undefined) => { if (o && picks.length < a.stops) { picks.push(o); spent += o.price; } };
    for (const k of a.wants) take(order.find((o) => o.kind === k && fits(o))); // cover what was asked for first
    for (;;) { // then fill the rest, preferring a spot in the same neighbourhood as the last stop when it is nearly as good
      if (picks.length >= a.stops) break;
      const cand = order.filter(fits);
      if (!cand.length) break;
      const last = picks[picks.length - 1];
      take((last?.loc ? cand.find((o) => o.loc === last.loc && o.s >= cand[0].s - 3) : undefined) ?? cand[0]);
    }
    return picks.sort((x, y) => ORDER.indexOf(x.kind) - ORDER.indexOf(y.kind));
  };
  const plans: Plan[] = [];
  const add = (order: typeof ranked, title: string, note: string) => {
    const picks = assemble(order);
    const key = picks.map((p) => p.id).sort().join();
    if (!picks.length || used.has(key)) return;
    used.add(key);
    const missing = a.wants.filter((k) => !picks.some((p) => p.kind === k));
    plans.push(finish(picks, a, title, missing.length ? `${note} No ${missing.map((k) => (k === 'night' ? 'night out' : k)).join(' or ')} fits alongside these within your time, budget and distance.` : note));
  };
  add(ranked, 'Best match', 'Highest fit for your answers.');
  const first = new Set(plans[0]?.stops.map((s) => s.id));
  add([...ranked].filter((o) => o.s > -1).sort((x, y) => x.price - y.price || y.s - x.s), 'Easy on the wallet', 'Keeps the spend low.');
  add([...ranked].sort((x, y) => Number(first.has(x.id)) - Number(first.has(y.id)) || y.s - x.s), 'Something different', 'Skips your top picks for a change.');
  return plans;
}
