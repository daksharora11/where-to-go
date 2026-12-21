'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { SPORT_EVENTS } from '@/lib/sports-events';
import { useListings, useAdult } from '@/lib/supabase';
import { Row } from '@/lib/ui';
import { CATS, CategoryTiles, LocalityCard } from '@/lib/hub';
import { localityOf, type Locality } from '@/lib/localities';
import { ratingOf } from '@/lib/reviews';
import { OUTLETS, sampleParties } from '@/lib/demo';
import { useLive, CROWD } from '@/lib/live';
import { Tag } from '@/lib/live-ui';
import { SportArt } from '@/lib/art';

export default function Home() {
  const { list, scores, loading, error } = useListings();
  const [adult] = useAdult();
  const today0 = new Date().toLocaleDateString('en-CA');
  const seen = list.filter((l) => (adult || !l.adult_only) && (!l.event_date || l.event_date >= today0));
  const rate = (l: (typeof list)[number]) => ratingOf(l, scores[l.id])?.value ?? 0;
  const top = seen.filter((l) => l.kind === 'place').sort((a, b) => rate(b) - rate(a) || a.name.localeCompare(b.name)).slice(0, 4);
  const counts = Object.fromEntries(CATS.map((c) => [c.id, seen.filter((l) => (c.id === 'Parties' ? l.kind === 'event' : l.kind === 'place' && l.type === c.id)).length]));
  const hubs = new Map<string, { loc: Locality; n: number }>();
  for (const l of seen) if (l.kind === 'place') { const x = localityOf(l); if (x.id.startsWith('more-')) continue; const e = hubs.get(x.id) ?? { loc: x, n: 0 }; e.n++; hubs.set(x.id, e); }
  const topHubs = [...hubs.values()].sort((a, b) => b.n - a.n || a.loc.name.localeCompare(b.loc.name)).slice(0, 8);
  const live = useLive();
  const router = useRouter();
  const [q, setQ] = useState('');
  const in14 = new Date(Date.now() + 14 * 864e5).toLocaleDateString('en-CA');
  const sportsSoon = SPORT_EVENTS.filter((e) => e.kind !== 'League' && e.kind !== 'Drop-in' && (e.end ?? e.start) >= today0 && e.start <= in14).sort((a, b) => a.start.localeCompare(b.start)).slice(0, 3);
  const today = new Date().toLocaleDateString('en-CA');
  const calm = OUTLETS.map((o) => ({ o, l: live.get(`shop:${o.id}`) })).filter((x) => x.l && !x.l.closed).sort((a, b) => a.l!.crowd! - b.l!.crowd!).slice(0, 2);
  const next = adult ? sampleParties().filter((p) => p.date >= today).slice(0, 2) : [];
  return (<>
    <h1 style={{ fontSize: 64 }}>What&apos;s<br />the vibe?</h1>
    <form className="searchbox" role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/search/?q=${encodeURIComponent(q.trim())}`); }}>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search places, parties, sports" aria-label="Search" />
      <button className="btn" type="submit">Search</button>
    </form>
    <div className="grid6">
      {[['date', 'Date', 'cyan', 3], ['friends', 'Friends', 'violet', 3], ['chill', 'Chill', 'cyan', 2], ['big', 'Go Big', 'pink', 2], ['cheap', 'Cheap', 'lime', 2]].map(([v, t, c, n]) =>
        <Link key={v} className={`tile big ${c}`} style={{ gridColumn: `span ${n}` }} href={`/quick/?v=${v}`}>{t}</Link>)}
    </div>
    <Link className="btn" href="/plan/">Plan my hangout</Link>
    {!loading && !error && <><h2>Browse</h2>
      <CategoryTiles counts={counts} href={(id) => `/explore/?cat=${encodeURIComponent(id)}`} />
      <div className="cats"><Link className="cat wide" href="/sports/"><SportArt sport="hockey" hue={['#2B6CB0', '#63B3ED']} className="catart" /><span className="catbar"><span className="big">Sports &amp; outdoors</span><span>Hockey, futsal, cricket, pickleball</span></span></Link></div>
      {topHubs.length > 0 && <><h2>Neighbourhoods</h2>
        <div className="locs">{topHubs.map(({ loc, n }) => <LocalityCard key={loc.id} loc={loc} count={n} href={`/explore/?loc=${loc.id}`} />)}</div></>}</>}
    {calm.length > 0 && <><h2>Least busy shopping now</h2>
      {calm.map(({ o, l }) => <Link className="card" key={o.id} href={`/spot/?id=shop:${o.id}`}><span className="cardtop"><span className="big name">{o.name}</span><Tag l={l} /></span><span className="sub">{CROWD[Math.round(l!.crowd!)]} · {l!.sale}</span></Link>)}</>}
    {next.length > 0 && <><h2>Coming up</h2>
      {next.map((p) => <Link className="card" key={p.id} href={`/spot/?id=party:${p.id}`}><span className="big name">{p.name}</span><span className="sub">{p.date === today ? 'Tonight' : p.date} · {p.city} · {p.music} · sample event</span></Link>)}</>}
    {sportsSoon.length > 0 && <><h2>Sports and outdoors, next two weeks</h2>
      {sportsSoon.map((e) => <Link className="card" key={e.id} href={`/sports/#${e.id}`}><span className="big name">{e.name}</span><span className="sub">{e.start <= today0 ? 'On now' : new Date(`${e.start}T12:00:00`).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' })} · {e.venue}, {e.city} · {e.kind}</span></Link>)}</>}
    <Link className="ghost" href="/live/">See everything live</Link>
    <h2>Places to try</h2>
    {loading && <p>Loading...</p>}{error && <p role="alert">{error}</p>}
    {top.map((l, i) => <Row key={l.id} l={l} s={scores[l.id]} i={i} />)}
  </>);
}
