'use client';
import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useListings, useAdult } from '@/lib/supabase';
import { Row } from '@/lib/ui';
import { LocalityCard } from '@/lib/hub';
import { localityOf, type Locality } from '@/lib/localities';
import { SPORTS, sportsOf } from '@/lib/sports';
import { SPORT_EVENTS } from '@/lib/sports-events';
import { sampleParties } from '@/lib/demo';

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });

function Inner() {
  const q = useSearchParams().get('q') ?? '';
  const router = useRouter();
  const [text, setText] = useState(q);
  const { list, scores, loading } = useListings();
  const [adult] = useAdult();
  const today = new Date().toLocaleDateString('en-CA');
  const words = norm(q).split(/\s+/).filter(Boolean);
  const hit = (hay: string) => words.length > 0 && words.every((w) => norm(hay).includes(w));

  const seen = list.filter((l) => (adult || !l.adult_only) && (!l.event_date || l.event_date >= today));
  const places = seen.filter((l) => hit([l.name, l.address, l.city, l.type, l.music ?? '', l.occasion ?? '', localityOf(l).name, ...sportsOf(l).map((id) => SPORTS.find((s) => s.id === id)?.label ?? '')].join(' ')));
  const hoods = new Map<string, { loc: Locality; n: number }>();
  for (const l of seen) if (l.kind === 'place') { const x = localityOf(l); if (x.id.startsWith('more-') || !hit(`${x.name} ${x.city}`)) continue; const e = hoods.get(x.id) ?? { loc: x, n: 0 }; e.n++; hoods.set(x.id, e); }
  const events = SPORT_EVENTS.filter((e) => (e.end ?? e.start) >= today && hit([e.name, e.venue, e.city, e.kind, e.note, ...e.sports.map((id) => SPORTS.find((s) => s.id === id)?.label ?? '')].join(' ')));
  const parties = adult ? sampleParties().filter((p) => p.date >= today && hit(`${p.name} ${p.venue} ${p.city} ${p.music} ${p.vibe}`)) : [];
  const total = places.length + hoods.size + events.length + parties.length;

  return (<>
    <h1>Search</h1>
    <form className="searchbox" role="search" onSubmit={(e) => { e.preventDefault(); router.replace(`/search/?q=${encodeURIComponent(text.trim())}`); }}>
      <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Try pickleball, Kensington or ramen" aria-label="Search" autoFocus />
      <button className="btn" type="submit">Search</button>
    </form>
    {!q && <p className="sub">Search places, neighbourhoods, parties and sports events.</p>}
    {q && loading && <p>Loading...</p>}
    {q && !loading && <p className="count">{total} {total === 1 ? 'result' : 'results'} for &ldquo;{q}&rdquo;</p>}
    {q && !loading && total === 0 && <p>Nothing matched. Try a shorter word, a neighbourhood, or a sport such as hockey.</p>}
    {hoods.size > 0 && <><h2>Neighbourhoods</h2><div className="locs">{[...hoods.values()].map(({ loc, n }) => <LocalityCard key={loc.id} loc={loc} count={n} href={`/explore/?loc=${loc.id}`} />)}</div></>}
    {events.length > 0 && <><h2>Sports events</h2>{events.map((e) => <Link key={e.id} className="card" href={`/sports/#${e.id}`}><span className="big name">{e.name}</span><span className="sub">{e.start >= today ? fmt(e.start) : 'On now'} · {e.venue}, {e.city} · {e.kind}</span></Link>)}</>}
    {parties.length > 0 && <><h2>Parties</h2>{parties.map((p) => <Link key={p.id} className="card" href={`/spot/?id=party:${p.id}`}><span className="big name">{p.name}</span><span className="sub">{fmt(p.date)} · {p.venue}, {p.city} · {p.music} <i className="tag sample">Sample</i></span></Link>)}</>}
    {places.length > 0 && <><h2>Places and events</h2>{places.slice(0, 40).map((l) => <Row key={l.id} l={l} s={scores[l.id]} />)}{places.length > 40 && <p className="sub">Showing the first 40. Add a word to narrow it down.</p>}</>}
  </>);
}
export default function Search() { return <Suspense fallback={<p>Loading...</p>}><Inner /></Suspense>; }
