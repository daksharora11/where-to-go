// Builds a SQL file of upcoming GTA events from the Ticketmaster Discovery API.
//
//   TICKETMASTER_API_KEY=xxxx node scripts/ticketmaster-import.mjs > events-tm.sql
//   node scripts/ticketmaster-import.mjs --fixture file.json     (offline test)
//
// Events come in LIVE with a link back to Ticketmaster on every one. Safe to run again:
// an event already in the table (same Ticketmaster link) is skipped.
import { readFileSync } from 'node:fs';

const CITIES = ['Toronto', 'Mississauga', 'Brampton', 'Vaughan'];
const DAYS = 60;      // how far ahead to look
const PER_CITY = 60;  // soonest events first
const clean = (s) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
const q = (s) => `'${clean(s).replace(/'/g, "''")}'`;
const arr = (a) => `array[${a.map(q).join(',')}]::text[]`;

// Ticketmaster's segment decides how the event is tagged in the app.
const SEGMENTS = {
  Music: { type: 'Night out', moods: ['Hype'], who: ['Friends', 'Date'] },
  Sports: { type: 'Activity', moods: ['Hype'], who: ['Friends', 'Family'] },
  'Arts & Theatre': { type: 'Activity', moods: ['Chill', 'New'], who: ['Date', 'Friends', 'Family'] },
};

/** One Ticketmaster event -> one listing row, or null to skip it. */
export function toRow(e, city) {
  const seg = SEGMENTS[e.classifications?.[0]?.segment?.name];
  const date = e.dates?.start?.localDate;
  const url = clean(e.url);
  const name = clean(e.name);
  if (!seg || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? '') || !/^https:\/\/\S+$/.test(url) || name.length < 2) return null;
  if (e.dates?.status?.code === 'cancelled') return null;
  const v = e._embedded?.venues?.[0];
  const where = clean([v?.name, v?.address?.line1].filter(Boolean).join(', '));
  const min = e.priceRanges?.find((p) => p.currency === 'CAD' || !p.currency)?.min;
  const time = e.dates?.start?.localTime ? ` at ${e.dates.start.localTime.slice(0, 5)}` : '';
  return {
    name: name.length > 80 ? `${name.slice(0, 77)}...` : name, city, address: where.slice(0, 120), seg, url,
    price: typeof min === 'number' && min >= 0 ? Math.round(min * 100) / 100 : null,
    date, note: `${clean(e.classifications[0].genre?.name ?? e.classifications[0].segment.name)}${time}. Tickets and times at Ticketmaster.`.slice(0, 200),
  };
}

export function build(eventsByCity, today) {
  const rows = [], seen = new Set();
  for (const city of CITIES) {
    const mine = [];
    for (const e of eventsByCity[city] ?? []) {
      const r = toRow(e, city);
      if (r && !seen.has(r.url)) { seen.add(r.url); mine.push(r); }
    }
    rows.push(...mine.sort((a, b) => a.date.localeCompare(b.date)).slice(0, PER_CITY));
  }
  const head = `-- Upcoming GTA events from Ticketmaster. ${rows.length} rows. Run in the Supabase SQL editor.\n-- Safe to run again: an event already in the table (same Ticketmaster link) is skipped.\n`;
  if (!rows.length) return head + '-- No events were found.\n';
  const values = rows.map((r) => `(${q(r.name)},${q(r.city)},${q(r.address)},${q(r.seg.type)},${arr(r.seg.moods)},${arr(r.seg.who)},${r.price ?? 'null'},${q(r.note)},'${r.date}'::date,${q(r.url)})`);
  return `${head}insert into public.listings (kind,name,city,address,type,moods,good_for,price_from,price_note,indoor,adult_only,event_date,source_url,checked_on,status)\nselect 'event', v.name, v.city, v.address, v.type, v.moods, v.good_for, v.price_from, v.price_note, true, false, v.event_date, v.source_url, '${today}'::date, 'live'\nfrom (values\n${values.join(',\n')}\n) as v(name,city,address,type,moods,good_for,price_from,price_note,event_date,source_url)\nwhere not exists (select 1 from public.listings l where l.source_url = v.source_url);\n`;
}

async function fetchCity(city, key, today) {
  const end = new Date(Date.now() + DAYS * 864e5).toISOString().slice(0, 10);
  const out = [];
  for (let page = 0; page < 3; page++) { // 3 pages of 100 is plenty
    const u = new URL('https://app.ticketmaster.com/discovery/v2/events.json');
    u.search = new URLSearchParams({ apikey: key, countryCode: 'CA', stateCode: 'ON', city, size: '100', page: String(page), sort: 'date,asc',
      startDateTime: `${today}T00:00:00Z`, endDateTime: `${end}T23:59:59Z`, classificationName: 'music,sports,arts & theatre' }).toString();
    const res = await fetch(u);
    const text = await res.text();
    if (!res.ok) throw new Error(`Ticketmaster answered ${res.status} for ${city}: ${text.replace(key, '***').slice(0, 300)}`);
    const j = JSON.parse(text);
    out.push(...(j._embedded?.events ?? []));
    if (page + 1 >= (j.page?.totalPages ?? 1)) break;
    await new Promise((r) => setTimeout(r, 400)); // stay well under 5 requests per second
  }
  return out;
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop());
if (isMain) {
  const today = new Date().toISOString().slice(0, 10);
  const fx = process.argv.indexOf('--fixture');
  let data = {};
  if (fx > -1) data = JSON.parse(readFileSync(process.argv[fx + 1], 'utf8'));
  else {
    const key = process.env.TICKETMASTER_API_KEY;
    if (!key) { console.error('TICKETMASTER_API_KEY is not set. Add it under Settings > Secrets and variables > Actions.'); process.exit(1); }
    for (const c of CITIES) { data[c] = await fetchCity(c, key, today); console.error(`${c}: ${data[c].length} events`); }
  }
  process.stdout.write(build(data, today));
}
