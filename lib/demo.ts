// DEMO DATA. Everything here is invented so the app feels alive before real people use it.
// Turn it all off by setting the GitHub variable NEXT_PUBLIC_DEMO to "off".
export const DEMO = process.env.NEXT_PUBLIC_DEMO !== 'off';

export type Outlet = { rail?: string; id: string; name: string; city: string; known: string; indoor: boolean; prices: [string, number, number][] };
// Mall names are real. Price ranges are sample figures, not from any store.
export const OUTLETS: Outlet[] = [
  { id: 'vaughan-mills', name: 'Vaughan Mills', city: 'Vaughan', known: 'Big indoor outlet-style mall', indoor: true, prices: [['Sneakers', 60, 140], ['Jeans', 35, 80], ['Hoodies', 30, 70], ['Winter jackets', 90, 220]] },
  { id: 'tpo', name: 'Toronto Premium Outlets', city: 'Halton Hills', known: 'Open-air designer outlets', indoor: false, prices: [['Sneakers', 65, 150], ['Jeans', 40, 95], ['Handbags', 90, 350], ['Winter jackets', 110, 300]] },
  { id: 'square-one', name: 'Square One', city: 'Mississauga', known: 'Huge mall with every staple', indoor: true, prices: [['Sneakers', 80, 180], ['Jeans', 40, 110], ['Hoodies', 35, 90], ['Winter jackets', 100, 350]] },
  { rail: 'Subway: Yorkdale station is at the mall.', id: 'yorkdale', name: 'Yorkdale', city: 'Toronto', known: 'Upscale and luxury', indoor: true, prices: [['Sneakers', 110, 250], ['Jeans', 70, 220], ['Handbags', 150, 900], ['Winter jackets', 200, 900]] },
  { rail: 'Subway: connects to Dundas and Queen stations.', id: 'eaton', name: 'Eaton Centre', city: 'Toronto', known: 'Downtown, on the subway', indoor: true, prices: [['Sneakers', 75, 180], ['Jeans', 40, 120], ['Hoodies', 35, 95], ['Winter jackets', 90, 320]] },
  { id: 'bramalea', name: 'Bramalea City Centre', city: 'Brampton', known: 'Easy everyday shopping', indoor: true, prices: [['Sneakers', 60, 150], ['Jeans', 30, 75], ['Hoodies', 25, 65], ['Winter jackets', 70, 200]] },
];

export type Party = {
  id: string; name: string; venue: string; city: string; date: string; time: string; price: number; music: string; vibe: string;
  lineup: [string, string][]; blurb: string; sample: boolean; tips: string[];
};
const day = (offset: number) => { const d = new Date(); d.setDate(d.getDate() + offset); return d.toLocaleDateString('en-CA'); };
const nextOn = (m: number, dom: number) => { const n = new Date(); let y = n.getFullYear(); if (new Date(y, m - 1, dom, 23) < n) y++; return new Date(y, m - 1, dom).toLocaleDateString('en-CA'); };
const friday = () => (5 - new Date().getDay() + 7) % 7;

// Invented parties at invented venues. Dates move with today so the list never goes stale.
export function sampleParties(): Party[] {
  if (!DEMO) return [];
  const p = (id: string, name: string, venue: string, city: string, date: string, time: string, price: number, music: string, vibe: string, lineup: [string, string][], blurb: string, tips: string[]): Party =>
    ({ id: `s-${id}`, name, venue, city, date, time, price, music, vibe, lineup, blurb, tips, sample: true });
  return [
    p('monday', 'Monday Reset', 'The Copper Room', 'Toronto', day(0), '9 PM', 10, 'House', 'Chill', [['9 PM', 'DJ Maple'], ['11 PM', 'Nico V']], 'Low lights, easy house, room to talk.', ['Good for a first visit', 'Short line']),
    p('desi', 'Desi Nights', 'Studio 905', 'Brampton', day(friday()), '10 PM', 25, 'Punjabi', 'Hype', [['10 PM', 'DJ Sandhu'], ['11:30 PM', 'Kiran K'], ['1 AM', 'Dhol set']], 'Punjabi and Bollywood with a live dhol set.', ['Arrive before 11', 'Dress sharp']),
    p('afro', 'Afro Heat', 'Warehouse 401', 'Mississauga', day(friday() + 1), '10 PM', 20, 'Afrobeats', 'Hype', [['10 PM', 'Tems Jr'], ['12 AM', 'DJ Lagoon']], 'Afrobeats and amapiano all night.', ['Coat check', 'Comfortable shoes']),
    p('rooftop', 'Skyline Social', 'Level Nine Lounge', 'Toronto', day(friday() + 1), '8 PM', 30, 'Top 40', 'Fancy', [['8 PM', 'Mira Sol'], ['11 PM', 'DJ North']], 'Dressy lounge night with a view.', ['Book a table early']),
    p('latin', 'Salsa After Dark', 'Casa Luna', 'Vaughan', day(friday() + 2), '7 PM', 15, 'Latin', 'New', [['7 PM', 'Beginner lesson'], ['8 PM', 'DJ Ramos']], 'Free lesson, then social dancing.', ['No partner needed']),
    p('throwback', 'Throwback Thursday', 'The Basement Club', 'Mississauga', day((4 - new Date().getDay() + 7) % 7), '9 PM', 10, 'Hip hop', 'Chill', [['9 PM', 'DJ Rewind']], '2000s hip hop and R&B.', ['Cheap cover']),
    p('nye', 'Midnight Countdown', 'Grand Hall 7', 'Brampton', nextOn(12, 31), '8 PM', 75, 'Top 40', 'Hype', [['8 PM', 'Dinner set'], ['10 PM', 'DJ Sandhu'], ['11:55 PM', 'Countdown']], "New Year's Eve with dinner and a countdown.", ['Arrange your ride home']),
    p('nyelounge', 'Gold Room NYE', 'Level Nine Lounge', 'Toronto', nextOn(12, 31), '9 PM', 90, 'House', 'Fancy', [['9 PM', 'Nico V'], ['11 PM', 'Mira Sol']], 'Black and gold, smaller crowd.', ['Formal dress']),
    p('patty', 'Green Out', 'Warehouse 401', 'Mississauga', nextOn(3, 17), '6 PM', 20, 'Top 40', 'Hype', [['6 PM', 'Fiddle set'], ['9 PM', 'DJ Lagoon']], "St. Patrick's party with a live fiddle opener.", ['Wear green']),
    p('halloween', 'Fright Factory', 'Studio 905', 'Brampton', nextOn(10, 31), '9 PM', 35, 'Hip hop', 'New', [['9 PM', 'DJ Rewind'], ['11 PM', 'Costume contest']], 'Costume contest and haunted entry.', ['Costume gets you in faster']),
  ].sort((a, b) => a.date.localeCompare(b.date));
}

// Stable pretend numbers: same item and hour give the same result for everyone.
export function seeded(key: string) {
  let h = 2166136261;
  for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
/** The time in Toronto, whatever time zone the viewer's phone is in. Read it with getHours() and getDay(). */
export const torontoNow = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Toronto' }));
// A rough overnight window, not any mall's posted hours. A real report always wins over it.
export const likelyClosed = (target: string, hour = torontoNow().getHours()) => target.startsWith('shop:') && (hour >= 22 || hour < 9);

export function typicalCrowd(id: string, hour: number, weekday = torontoNow().getDay()) {
  const weekend = weekday === 0 || weekday === 6 ? 1 : weekday === 5 ? 0.6 : 0;
  const peak = id.startsWith('party:') ? 24 : 15; // parties fill late, shops mid-afternoon
  const h = id.startsWith('party:') && hour < 12 ? hour + 24 : hour;
  const base = 4.2 * Math.exp(-((h - peak) ** 2) / 22) + weekend + seeded(id)() * 0.8;
  return Math.min(5, Math.max(1, Math.round(base)));
}
