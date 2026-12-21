'use client';
import Link from 'next/link';
import { Suspense, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useListings, useAdult } from '@/lib/supabase';
import { AREAS, type Area, type Listing } from '@/lib/planner';
import { Chips, Row } from '@/lib/ui';
import { CATS, CategoryTiles, LocalityCard, LocScene } from '@/lib/hub';
import { localityOf, localityById, type Locality } from '@/lib/localities';
import { ratingOf } from '@/lib/reviews';

const isCat = (l: Listing, c: string) => c === 'Any' || (c === 'Parties' ? l.kind === 'event' : l.kind === 'place' && l.type === c);
const evLoc = (city: Area): Locality => ({ id: `ev-${city}`, name: `Parties in ${city}`, city, kind: 'skyline', blurb: 'Upcoming nights out.' });
const lastIfMore = (a: Locality, b: Locality) => Number(a.id.startsWith('more-')) - Number(b.id.startsWith('more-'));

function Inner() {
  const sp = useSearchParams();
  const { list, scores, loading, error } = useListings();
  const [adult] = useAdult();
  const [cat, setCat] = useState(sp.get('cat') ?? 'Any');
  const [loc, setLoc] = useState(sp.get('loc') ?? 'Any');
  const [area, setArea] = useState('Any');
  const [max, setMax] = useState('Any');
  const [music, setMusic] = useState('Any');
  const [open, setOpen] = useState<string[]>([]);
  const [allGroups, setAllGroups] = useState(false);
  const results = useRef<HTMLDivElement>(null);
  const today = new Date().toLocaleDateString('en-CA');

  // Everything the person is allowed to see, narrowed by the filters that do not pick a category or neighbourhood.
  const pool = list.filter((l) => (adult || !l.adult_only) && (!l.event_date || l.event_date >= today) && (area === 'Any' || l.city === area) &&
    (music === 'Any' || l.music === music) && (max === 'Any' || (l.price_from !== null && l.price_from <= Number(max.slice(1)))));
  const counts = Object.fromEntries(CATS.map((c) => [c.id, pool.filter((l) => isCat(l, c.id)).length]));
  const inCat = pool.filter((l) => isCat(l, cat));

  const byLoc = new Map<string, { loc: Locality; n: number }>();
  for (const l of inCat) if (l.kind === 'place') { const x = localityOf(l); const e = byLoc.get(x.id) ?? { loc: x, n: 0 }; e.n++; byLoc.set(x.id, e); }
  const cards = [...byLoc.values()].sort((a, b) => lastIfMore(a.loc, b.loc) || b.n - a.n || a.loc.name.localeCompare(b.loc.name));
  const picked = loc !== 'Any' ? localityById(loc) : undefined;
  if (picked && !byLoc.has(picked.id)) cards.unshift({ loc: picked, n: 0 });

  const shown = inCat.filter((l) => loc === 'Any' || (l.kind === 'place' && localityOf(l).id === loc));
  const groups = new Map<string, { loc: Locality; items: Listing[] }>();
  for (const l of shown) {
    const x = l.kind === 'event' ? evLoc(l.city) : localityOf(l);
    if (!groups.has(x.id)) groups.set(x.id, { loc: x, items: [] });
    groups.get(x.id)!.items.push(l);
  }
  const rank = (l: Listing) => ratingOf(l, scores[l.id])?.value ?? 0;
  const ordered = [...groups.values()].map((g) => ({ ...g, items: g.items.sort((a, b) => (a.kind === 'event' ? (a.event_date ?? '').localeCompare(b.event_date ?? '') : rank(b) - rank(a)) || a.name.localeCompare(b.name)) }))
    .sort((a, b) => lastIfMore(a.loc, b.loc) || b.items.length - a.items.length || a.loc.name.localeCompare(b.loc.name));
  const single = loc !== 'Any';
  const visible = single || allGroups ? ordered : ordered.slice(0, 6);
  const genres = Array.from(new Set(list.filter((l) => l.music && (!l.event_date || l.event_date >= today)).map((l) => l.music as string))).sort();
  const filtered = cat !== 'Any' || loc !== 'Any' || area !== 'Any' || max !== 'Any' || music !== 'Any';
  const jump = () => setTimeout(() => results.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);

  return (<>
    <h1>Explore</h1>
    <Link className="ghost" href="/post/">Post your party</Link> <Link className="ghost" href="/sports/">Sports &amp; outdoors</Link>
    <h2>What are you into?</h2>
    <CategoryTiles counts={counts} value={cat} onPick={(id) => { setCat(cat === id ? 'Any' : id); if (id === 'Parties') setLoc('Any'); jump(); }} />
    <Chips label="City" options={['Any', ...AREAS]} value={area} onPick={(a) => { setArea(a); setLoc('Any'); }} />
    {cat !== 'Parties' && cards.length > 0 && <>
      <h2>Pick a neighbourhood</h2>
      <div className="locs">{cards.map(({ loc: x, n }) => <LocalityCard key={x.id} loc={x} count={n} on={loc === x.id} onPick={() => { setLoc(loc === x.id ? 'Any' : x.id); jump(); }} />)}</div>
    </>}
    <details className="more"><summary>More filters</summary>
      {genres.length > 0 && <Chips label="Music" options={['Any', ...genres]} value={music} onPick={setMusic} />}
      <Chips label="Listed price up to" options={['Any', '$15', '$30', '$60']} value={max} onPick={setMax} />
    </details>
    <div ref={results} className="anchor" />
    {loading && <p>Loading...</p>}{error && <p role="alert">{error}</p>}
    {!loading && !error && <p className="count">{shown.length} {shown.length === 1 ? 'result' : 'results'}{filtered && <button className="link" onClick={() => { setCat('Any'); setLoc('Any'); setArea('Any'); setMax('Any'); setMusic('Any'); }}>Clear filters</button>}</p>}
    {!loading && !error && !shown.length && <p>Nothing matches. Try loosening a filter.</p>}
    {single && picked && <div className="banner"><LocScene loc={picked} className="bannerart" width={960} credit /><span className="catbar"><span className="big">{picked.name}</span><span>{picked.blurb}</span></span></div>}
    {visible.map(({ loc: x, items }) => {
      const expanded = single || open.includes(x.id);
      return (<section key={x.id} aria-label={x.name}>
        {!single && <div className="ghead"><LocScene loc={x} className="gthumb" width={250} /><span><span className="big name">{x.name}</span><span className="sub">{x.city} · {items.length} {items.length === 1 ? 'result' : 'results'}</span></span></div>}
        {(expanded ? items : items.slice(0, 3)).map((l, i) => <Row key={l.id} l={l} s={scores[l.id]} i={i} showLoc={false} />)}
        {!expanded && items.length > 3 && <button className="ghost" onClick={() => setOpen([...open, x.id])}>Show all {items.length}</button>}
      </section>);
    })}
    {!single && ordered.length > 6 && <button className="ghost" onClick={() => setAllGroups(!allGroups)}>{allGroups ? 'Show fewer neighbourhoods' : `Show all ${ordered.length} neighbourhoods`}</button>}
  </>);
}
export default function Explore() { return <Suspense><Inner /></Suspense>; }
