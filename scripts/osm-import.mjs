// Builds a SQL file of real GTA venues from OpenStreetMap, ready to paste into the Supabase SQL editor.
// Every venue comes in HIDDEN. You open Admin, check one, set it to live. Nothing shows to the public until you do.
//
//   node scripts/osm-import.mjs > venues-osm.sql          (needs internet; GitHub Actions has it)
//   node scripts/osm-import.mjs --fixture file.json       (offline test with saved Overpass output)
//
// Data © OpenStreetMap contributors, licensed ODbL. Keep the credit in the app's footer if you show it.
import { readFileSync } from 'node:fs';

const CITIES = ['Brampton', 'Mississauga', 'Toronto', 'Vaughan'];
const BOX = { south: 43.3, north: 44.1, west: -80.1, east: -79.0 }; // sanity box around the GTA
const CAP = { 'Night out': 30, Food: 40, Activity: 40, Shop: 15 }; // per city, best-described first
const MIRRORS = [
  'https://lz4.overpass-api.de/api/interpreter',
  'https://z.overpass-api.de/api/interpreter',
  'https://overpass.openstreetmap.fr/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

// tag -> how it shows up in the app
const KINDS = [
  { key: 'amenity', value: 'nightclub', type: 'Night out', moods: ['Hype'], who: ['Friends'], indoor: true, adult: true },
  { key: 'amenity', value: 'bar', type: 'Night out', moods: ['Hype', 'Chill'], who: ['Friends', 'Date'], indoor: true, adult: true },
  { key: 'amenity', value: 'pub', type: 'Night out', moods: ['Chill'], who: ['Friends', 'Date'], indoor: true, adult: true },
  { key: 'amenity', value: 'restaurant', type: 'Food', moods: ['Chill'], who: ['Date', 'Friends', 'Family'], indoor: true, adult: false },
  { key: 'amenity', value: 'cafe', type: 'Food', moods: ['Chill'], who: ['Solo', 'Date', 'Friends'], indoor: true, adult: false },
  { key: 'amenity', value: 'ice_cream', type: 'Food', moods: ['Chill'], who: ['Date', 'Friends', 'Family'], indoor: true, adult: false },
  { key: 'amenity', value: 'cinema', type: 'Activity', moods: ['Chill'], who: ['Date', 'Friends', 'Family'], indoor: true, adult: false },
  { key: 'amenity', value: 'arts_centre', type: 'Activity', moods: ['Chill', 'New'], who: ['Date', 'Friends', 'Family'], indoor: true, adult: false },
  { key: 'leisure', value: 'bowling_alley', type: 'Activity', moods: ['Hype'], who: ['Friends', 'Date', 'Family'], indoor: true, adult: false },
  { key: 'leisure', value: 'amusement_arcade', type: 'Activity', moods: ['Hype'], who: ['Friends', 'Date', 'Family'], indoor: true, adult: false },
  { key: 'leisure', value: 'escape_game', type: 'Activity', moods: ['Hype', 'New'], who: ['Friends', 'Date'], indoor: true, adult: false },
  { key: 'leisure', value: 'miniature_golf', type: 'Activity', moods: ['Hype'], who: ['Friends', 'Date', 'Family'], indoor: false, adult: false },
  { key: 'leisure', value: 'ice_rink', type: 'Activity', moods: ['Hype'], who: ['Friends', 'Date', 'Family'], indoor: true, adult: false },
  { key: 'tourism', value: 'museum', type: 'Activity', moods: ['Chill', 'New'], who: ['Date', 'Friends', 'Family', 'Solo'], indoor: true, adult: false },
  { key: 'tourism', value: 'gallery', type: 'Activity', moods: ['Chill', 'New'], who: ['Date', 'Friends', 'Solo'], indoor: true, adult: false },
  { key: 'tourism', value: 'zoo', type: 'Activity', moods: ['Chill'], who: ['Date', 'Friends', 'Family'], indoor: false, adult: false },
  { key: 'shop', value: 'mall', type: 'Shop', moods: ['Chill'], who: ['Friends', 'Family', 'Solo'], indoor: true, adult: false },
];

export function query(city) {
  // One clause per tag key (not per value) keeps the server's workload small.
  const byKey = {};
  for (const k of KINDS) (byKey[k.key] ??= []).push(k.value);
  const parts = Object.entries(byKey).map(([key, vals]) => `nwr(area.a)["${key}"~"^(${vals.join('|')})$"]["name"];`).join('\n  ');
  return `[out:json][timeout:180];\narea["boundary"="administrative"]["name"="${city}"]["admin_level"~"^(6|8)$"]->.a;\n(\n  ${parts}\n);\nout center tags;`;
}

const clean = (s) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
const q = (s) => `'${clean(s).replace(/'/g, "''")}'`;
const arr = (a) => `array[${a.map(q).join(',')}]::text[]`;

/** One Overpass element -> one listing row, or null if it should be skipped. */
export function toListing(el, city) {
  const t = el.tags ?? {};
  const lat = el.lat ?? el.center?.lat, lon = el.lon ?? el.center?.lon;
  if (lat == null || lon == null || lat < BOX.south || lat > BOX.north || lon < BOX.west || lon > BOX.east) return null;
  const kind = KINDS.find((k) => t[k.key] === k.value);
  const name = clean(t.name);
  if (!kind || name.length < 2 || name.length > 80) return null;
  if (t.disused || t['disused:amenity'] || t.abandoned || t.opening_hours === 'closed') return null;
  const street = clean(`${t['addr:housenumber'] ?? ''} ${t['addr:street'] ?? ''}`);
  const site = clean(t.website ?? t['contact:website'] ?? '');
  const osm = `https://www.openstreetmap.org/${el.type}/${el.id}`;
  const url = /^https:\/\/\S+$/.test(site) && site.length < 300 ? site : osm;
  // The more a mapper filled in, the more likely the place is real and current.
  const richness = ['website', 'contact:website', 'opening_hours', 'phone', 'contact:phone', 'addr:street', 'cuisine'].filter((k) => t[k]).length;
  return { name, city, address: street.slice(0, 120), kind, url, richness, id: `${el.type}/${el.id}` };
}

export function build(elementsByCity, today) {
  const rows = [];
  for (const city of CITIES) {
    const seen = new Set(), byType = {};
    for (const el of elementsByCity[city] ?? []) {
      const r = toListing(el, city);
      if (!r) continue;
      const dupe = `${r.name.toLowerCase()}|${r.address.toLowerCase()}`; // same name at the same address
      if (seen.has(dupe)) continue;
      seen.add(dupe);
      (byType[r.kind.type] ??= []).push(r);
    }
    for (const [type, list] of Object.entries(byType))
      rows.push(...list.sort((a, b) => b.richness - a.richness || a.name.localeCompare(b.name)).slice(0, CAP[type]));
  }
  const values = rows.map((r) =>
    `(${q(r.name)},${q(r.city)},${q(r.address)},${q(r.kind.type)},${arr(r.kind.moods)},${arr(r.kind.who)},${r.kind.indoor},${r.kind.adult},${q(r.url)},'${today}'::date)`);
  const head = `-- Real GTA venues from OpenStreetMap (© OpenStreetMap contributors, ODbL). ${rows.length} rows, all HIDDEN.\n-- Run once in the Supabase SQL editor. Then open Admin, check each place, and set the good ones to live.\n-- Safe to run again: places already in the table (same name and city) are skipped.\n`;
  if (!rows.length) return head + '-- No rows were found.\n';
  return `${head}insert into public.listings (name,city,address,type,moods,good_for,indoor,adult_only,source_url,checked_on,status)\nselect v.name, v.city, v.address, v.type, v.moods, v.good_for, v.indoor, v.adult_only, v.source_url, v.checked_on, 'hidden'\nfrom (values\n${values.join(',\n')}\n) as v(name,city,address,type,moods,good_for,indoor,adult_only,source_url,checked_on)\nwhere not exists (select 1 from public.listings l where lower(l.name) = lower(v.name) and l.city = v.city);\n`;
}

async function fetchCity(city) {
  const problems = [];
  for (let round = 0; round < 2; round++) {
    for (const url of MIRRORS) {
      try {
        const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'where-to-go-gta-venue-import (github.com/daksharora11/where-to-go)', accept: 'application/json' }, body: 'data=' + encodeURIComponent(query(city)) });
        const text = await res.text();
        let json = null;
        try { json = JSON.parse(text); } catch { /* the server sent an error page, not data */ }
        if (res.ok && json && Array.isArray(json.elements) && !json.remark) return json.elements;
        const why = `${url} -> HTTP ${res.status}: ${json?.remark ?? text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300)}`;
        problems.push(why);
        console.error(`${city} attempt failed: ${why}`);
      } catch (e) { const m = `${e.message}${e.cause ? ` (${e.cause.code ?? e.cause.message})` : ''}`; problems.push(`${url}: ${m}`); console.error(`${city} attempt failed: ${url}: ${m}`); }
      await new Promise((r) => setTimeout(r, 4000));
    }
  }
  throw new Error(`Could not fetch ${city}.\n${problems.join('\n')}`);
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop());
if (isMain) {
  const today = new Date().toISOString().slice(0, 10);
  const fx = process.argv.indexOf('--fixture');
  let data = {};
  if (fx > -1) data = JSON.parse(readFileSync(process.argv[fx + 1], 'utf8'));
  else for (const c of CITIES) { data[c] = await fetchCity(c); console.error(`${c}: ${data[c].length} elements`); await new Promise((r) => setTimeout(r, 5000)); }
  process.stdout.write(build(data, today));
}
