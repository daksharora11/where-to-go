import type { Area, Listing } from './planner';

// Neighbourhoods and shopping hubs, so places can be browsed by area instead of one long list.
// The sort is done here from each place's street address and name, so no database change is needed.
// A place that matches nothing lands in "More in <city>".
export type LocKind = 'mall' | 'market' | 'strip' | 'skyline' | 'waterfront' | 'town';
export type Locality = { id: string; name: string; city: Area; kind: LocKind; blurb: string };

const L = (id: string, name: string, city: Area, kind: LocKind, blurb: string): Locality => ({ id, name, city, kind, blurb });
export const LOCALITIES: Locality[] = [
  L('kensington', 'Kensington Market', 'Toronto', 'market', 'Vintage shops, street food and tiny late-night bars.'),
  L('chinatown', 'Spadina and Chinatown', 'Toronto', 'strip', 'Dim sum, bubble tea and noodles after midnight.'),
  L('entertainment', 'Entertainment District', 'Toronto', 'skyline', 'Theatres, big clubs and escape rooms.'),
  L('queenwest', 'Queen West', 'Toronto', 'strip', 'Galleries, bars and independent shops.'),
  L('downtown', 'Downtown and Eaton Centre', 'Toronto', 'skyline', 'Cinemas, shopping and the busiest corner in the city.'),
  L('oldtown', 'St. Lawrence and Old Town', 'Toronto', 'market', 'The old market, brunch spots and cobbled lanes.'),
  L('distillery', 'Distillery District', 'Toronto', 'market', 'Brick lanes, galleries and cosy patios.'),
  L('yorkville', 'Yorkville and Bloor', 'Toronto', 'skyline', 'Boutiques, museums and rooftop patios.'),
  L('annex', 'The Annex and Koreatown', 'Toronto', 'strip', 'Ramen, karaoke and board game cafes.'),
  L('littleitaly', 'Little Italy and College', 'Toronto', 'strip', 'Patios, cocktail bars and live music.'),
  L('church', 'Church and Wellesley', 'Toronto', 'strip', 'Lively bars, cafes and late-night food.'),
  L('bloorcourt', 'Bloorcourt and Dundas West', 'Toronto', 'strip', 'Breweries and neighbourhood bars.'),
  L('roncesvalles', 'Roncesvalles and Junction', 'Toronto', 'town', 'Bakeries, pubs and a village feel.'),
  L('danforth', 'The Danforth', 'Toronto', 'strip', 'Greek food, bakeries and long patio nights.'),
  L('leslieville', 'Leslieville and Queen East', 'Toronto', 'strip', 'Brunch, breweries and vintage finds.'),
  L('beaches', 'The Beaches', 'Toronto', 'waterfront', 'Boardwalk walks, ice cream and the lake.'),
  L('midtown', 'Yonge and Eglinton', 'Toronto', 'skyline', 'Cinemas, patios and easy dinners.'),
  L('northyork', 'North York Centre', 'Toronto', 'skyline', 'Big food courts, cinemas and late dining.'),
  L('yorkdale', 'Yorkdale', 'Toronto', 'mall', 'Upscale mall with cinemas and big-name stores.'),
  L('scarborough', 'Scarborough Town Centre', 'Toronto', 'mall', 'East-end mall with a cinema and a big food court.'),
  L('liberty', 'Liberty Village', 'Toronto', 'strip', 'Converted factories, craft beer and patios.'),
  L('harbourfront', 'Harbourfront and Port Lands', 'Toronto', 'waterfront', 'Lake views, studios and event spaces.'),

  L('squareone', 'Square One', 'Mississauga', 'mall', 'Huge mall with dining and nightlife around it.'),
  L('portcredit', 'Port Credit', 'Mississauga', 'waterfront', 'Lakefront patios and small-town shops.'),
  L('streetsville', 'Streetsville', 'Mississauga', 'town', 'A village main street with pubs and cafes.'),
  L('erinmills', 'Erin Mills', 'Mississauga', 'mall', 'Mall, cinemas and family dinners.'),
  L('meadowvale', 'Meadowvale', 'Mississauga', 'mall', 'Town centre shopping and relaxed hangouts.'),
  L('hurontario', 'Hurontario Corridor', 'Mississauga', 'strip', 'Casual food and games along the main drag.'),
  L('dundasmiss', 'Dundas Strip', 'Mississauga', 'strip', 'Lounges, cafes and late-night spots.'),
  L('clarkson', 'Clarkson and Lorne Park', 'Mississauga', 'town', 'Quiet village streets near the lake.'),
  L('airport', 'Airport Corridor', 'Mississauga', 'strip', 'Axe throwing, glow games and big-box fun.'),

  L('downtownbrampton', 'Downtown Brampton', 'Brampton', 'town', 'Queen Street patios, pubs and the old main street.'),
  L('bramalea', 'Bramalea', 'Brampton', 'mall', 'City Centre mall, big parks and everyday hangouts.'),
  L('torbram', 'Steeles and Torbram', 'Brampton', 'strip', 'Plazas with bowling, games and late food.'),
  L('trinity', 'Trinity Common', 'Brampton', 'mall', 'Big plaza with food and cinemas.'),

  L('vaughanmills', 'Vaughan Mills', 'Vaughan', 'mall', 'Outlet-style mall with bowling, cinemas and games.'),
  L('promenade', 'Promenade and Thornhill', 'Vaughan', 'mall', 'Big plaza with food, cinemas and shops.'),
  L('vmc', 'Vaughan Metropolitan Centre', 'Vaughan', 'skyline', 'New towers, cafes and the Highway 7 strip.'),
  L('woodbridge', 'Woodbridge', 'Vaughan', 'town', 'Italian bakeries, patios and escape rooms.'),
  L('maple', 'Maple', 'Vaughan', 'town', 'Quiet streets with local favourites.'),
  L('concord', 'Concord and Steeles', 'Vaughan', 'strip', 'Plazas packed with food and games.'),
];
const BY_ID = new Map(LOCALITIES.map((x) => [x.id, x]));

// [locality, city, { words in name or address, street names, house number range }]. First match wins.
type Rule = [string, Area, { words?: string[]; streets?: string[]; min?: number; max?: number }];
const RULES: Rule[] = [
  // Named places first
  ['distillery', 'Toronto', { words: ['distillery'] }],
  ['oldtown', 'Toronto', { words: ['st. lawrence', 'st lawrence'] }],
  ['kensington', 'Toronto', { words: ['kensington'], streets: ['augusta avenue', 'baldwin street', 'nassau street', 'oxford street', 'denison avenue', 'st andrew street'] }],
  ['downtown', 'Toronto', { words: ['eaton centre', 'dundas square', 'yonge-dundas'] }],
  ['yorkdale', 'Toronto', { words: ['yorkdale'], streets: ['allen road'] }],
  ['northyork', 'Toronto', { words: ['empress walk', 'north york centre'] }],
  ['scarborough', 'Toronto', { words: ['scarborough town centre'], streets: ['borough drive', 'ellesmere road'] }],
  ['liberty', 'Toronto', { words: ['liberty village'], streets: ['east liberty street', 'liberty street', 'hanna avenue', 'atlantic avenue', 'fraser avenue'] }],
  ['harbourfront', 'Toronto', { words: ['harbourfront', 'port lands'], streets: ['queens quay west', 'queens quay east', 'villiers street', 'cherry street', 'lake shore boulevard east', 'lake shore boulevard west'] }],
  ['beaches', 'Toronto', { words: ['the beaches'], streets: ['kingston road'] }],
  ['squareone', 'Mississauga', { words: ['square one'], streets: ['rathburn road west', 'confederation parkway', 'city centre drive', 'duke of york boulevard', 'webb drive', 'station gate road', 'prince of wales drive', 'living arts drive'] }],
  ['portcredit', 'Mississauga', { words: ['port credit'], streets: ['lakeshore road east', 'lakeshore road west', 'port street east', 'port street west', 'stavebank road'] }],
  ['streetsville', 'Mississauga', { words: ['streetsville'], streets: ['queen street south', 'britannia road west'] }],
  ['erinmills', 'Mississauga', { words: ['erin mills'], streets: ['erin mills parkway', 'eglinton avenue west', 'glen erin drive'] }],
  ['meadowvale', 'Mississauga', { words: ['meadowvale'], streets: ['meadowvale town centre circle', 'meadowvale boulevard', 'montevideo road', 'battleford road', 'derry road west'] }],
  ['clarkson', 'Mississauga', { words: ['clarkson', 'lorne park'], streets: ['royal windsor drive', 'clarkson road north', 'clarkson road south', 'lorne park road', 'truscott drive', 'orr road'] }],
  ['hurontario', 'Mississauga', { streets: ['hurontario street'] }],
  ['dundasmiss', 'Mississauga', { streets: ['dundas street west', 'dundas street east'] }],
  ['airport', 'Mississauga', { streets: ['dixie road', 'tomken road', 'matheson boulevard east', 'matheson boulevard west', 'aimco boulevard', 'courtney park drive east', 'courtney park drive west', 'courtneypark drive east', 'courtneypark drive west', 'derry road east', 'silver dart drive', 'world drive'] }],
  ['bramalea', 'Brampton', { words: ['bramalea'], streets: ['peel centre drive', 'bramalea road', 'central park drive', 'bramtree court'] }],
  ['torbram', 'Brampton', { streets: ['west drive', 'lisa street', 'advance boulevard', 'torbram road', 'steeles avenue east', 'resolution drive', 'peter robertson boulevard'] }],
  ['trinity', 'Brampton', { words: ['trinity common'], streets: ['great lakes drive', 'bovaird drive east'] }],
  ['vaughanmills', 'Vaughan', { words: ['vaughan mills'], streets: ['bass pro mills drive', 'colossus drive'] }],
  ['woodbridge', 'Vaughan', { words: ['woodbridge'], streets: ['woodbridge avenue', 'kipling avenue', 'winges road', 'islington avenue', 'woodstream boulevard', 'martin grove road', 'highway 27'] }],
  ['promenade', 'Vaughan', { words: ['promenade'], streets: ['promenade circle', 'centre street', 'thornhill woods drive', 'new westminster drive'] }],

  // Streets that run through several neighbourhoods, split by house number
  ['kensington', 'Toronto', { streets: ['college street'], min: 250, max: 480 }],
  ['littleitaly', 'Toronto', { streets: ['college street', 'clinton street'], min: 481 }],
  ['chinatown', 'Toronto', { streets: ['spadina avenue'], min: 250, max: 620 }],
  ['chinatown', 'Toronto', { streets: ['dundas street west'], min: 250, max: 700 }],
  ['annex', 'Toronto', { streets: ['spadina avenue'], min: 621 }],
  ['annex', 'Toronto', { streets: ['harbord street', 'dupont street', 'bathurst street'], max: 999 }],
  ['annex', 'Toronto', { streets: ['bloor street west'], min: 350, max: 899 }],
  ['yorkville', 'Toronto', { streets: ['bloor street west'], max: 349 }],
  ['yorkville', 'Toronto', { streets: ['cumberland street', 'yorkville avenue', "queen's park", 'queens park', 'avenue road'] }],
  ['bloorcourt', 'Toronto', { streets: ['bloor street west'], min: 900 }],
  ['bloorcourt', 'Toronto', { streets: ['dundas street west'], min: 701, max: 1699 }],
  ['roncesvalles', 'Toronto', { streets: ['dundas street west'], min: 1700 }],
  ['roncesvalles', 'Toronto', { streets: ['roncesvalles avenue'] }],
  ['entertainment', 'Toronto', { streets: ['bremner boulevard', 'front street west', 'navy wharf court', 'king street west', 'john street', 'peter street', 'adelaide street west', 'richmond street west', 'blue jays way', 'wellington street west', 'duncan street', 'widmer street'] }],
  ['entertainment', 'Toronto', { streets: ['spadina avenue'], max: 249 }],
  ['entertainment', 'Toronto', { streets: ['dundas street west'], max: 249 }],
  ['queenwest', 'Toronto', { streets: ['queen street west', 'ossington avenue'] }],
  ['downtown', 'Toronto', { streets: ['dundas street east', 'bay street', 'university avenue', 'elm street', 'mutual street', 'bond street', 'york street', 'gerrard street east', 'gerrard street west'] }],
  ['downtown', 'Toronto', { streets: ['yonge street'], max: 800 }],
  ['midtown', 'Toronto', { streets: ['yonge street'], min: 1500, max: 3500 }],
  ['northyork', 'Toronto', { streets: ['yonge street'], min: 4500 }],
  ['oldtown', 'Toronto', { streets: ['front street east', 'the esplanade', 'jarvis street'] }],
  ['church', 'Toronto', { streets: ['church street', 'wellesley street east'] }],
  ['danforth', 'Toronto', { streets: ['danforth avenue'] }],
  ['leslieville', 'Toronto', { streets: ['queen street east'], max: 1799 }],
  ['beaches', 'Toronto', { streets: ['queen street east'], min: 1800 }],
  ['yorkdale', 'Toronto', { streets: ['dufferin street'], min: 3000 }],
  ['downtownbrampton', 'Brampton', { streets: ['queen street east', 'queen street west'], max: 999 }],
  ['downtownbrampton', 'Brampton', { streets: ['main street north', 'main street south', 'george street north', 'george street south', 'mill street north', 'mill street south', 'wellington street west', 'wellington street east', 'nelson street west', 'church street east', 'church street west', 'mcmurchy avenue south', 'clarence street', 'john street', 'theatre lane', 'scott street', 'chapel street'] }],
  ['bramalea', 'Brampton', { streets: ['queen street east'], min: 1000 }],
  ['vaughanmills', 'Vaughan', { streets: ['rutherford road'], min: 2000 }],
  ['vmc', 'Vaughan', { streets: ['highway 7', 'interchange way', 'millway avenue', 'apple mill road', 'edgeley boulevard', 'jane street'] }],
  ['maple', 'Vaughan', { words: ['maple'], streets: ['major mackenzie drive west', 'major mackenzie drive east', 'keele street', 'dufferin street', 'mcnaughton road', 'windflower gate'] }],
  ['concord', 'Vaughan', { words: ['concord'], streets: ['northview boulevard', 'steeles avenue west', 'applewood crescent', 'connie crescent'] }],
];

const WORDS: Record<string, string> = { st: 'street', rd: 'road', dr: 'drive', ave: 'avenue', av: 'avenue', blvd: 'boulevard', ct: 'court', pkwy: 'parkway', hwy: 'highway', cres: 'crescent', w: 'west', e: 'east', n: 'north', s: 'south' };

/** "92-95 Front St E, Unit 3" becomes { num: 92, street: "front street east" }. */
export function parseAddress(address: string) {
  const first = address.split(',')[0].toLowerCase().replace(/\s+(unit|suite|#|ste)\b.*$/, '').replace(/\.$/, '').trim();
  const m = first.match(/^(\d+)[a-z]?(?:\s*[-;&]\s*\d+[a-z]?)?\s+(.*)$/);
  const num = m ? Number(m[1]) : null;
  const street = (m ? m[2] : first).replace(/\./g, '').split(/\s+/).map((w, i) => (i === 0 ? w : WORDS[w] ?? w)).join(' ');
  return { num, street };
}

const cache = new Map<string, Locality>();
const more = (city: Area): Locality => ({ id: `more-${city.toLowerCase()}`, name: `More in ${city}`, city, kind: 'town', blurb: 'Everything else we have listed here.' });

export function localityOf(l: Pick<Listing, 'id' | 'name' | 'address' | 'city'>): Locality {
  const hit = cache.get(l.id);
  if (hit) return hit;
  const text = `${l.name} ${l.address}`.toLowerCase();
  const { num, street } = parseAddress(l.address);
  let found: Locality | undefined;
  for (const [id, city, r] of RULES) {
    if (city !== l.city) continue;
    const byWord = r.words?.some((w) => text.includes(w));
    const byStreet = street && r.streets?.some((s) => street === s || street.startsWith(`${s} `)) &&
      (r.min === undefined && r.max === undefined ? true : num !== null && num >= (r.min ?? 0) && num <= (r.max ?? Infinity));
    if (byWord || byStreet) { found = BY_ID.get(id); break; }
  }
  const out = found ?? more(l.city);
  cache.set(l.id, out);
  return out;
}
export const localityById = (id: string, city?: Area): Locality | undefined => BY_ID.get(id) ?? (city ? more(city) : id.startsWith('more-') ? more((id.slice(5)[0].toUpperCase() + id.slice(6)) as Area) : undefined);
