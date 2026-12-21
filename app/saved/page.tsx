'use client';
import Link from 'next/link';
import { useListings, useAdult } from '@/lib/supabase';
import { Row } from '@/lib/ui';
import { useSaved, Heart } from '@/lib/saved';
import { SPORT_EVENTS } from '@/lib/sports-events';
import { OUTLETS, sampleParties } from '@/lib/demo';

export default function Saved() {
  const { saved } = useSaved();
  const { list, scores, loading } = useListings();
  const [adult] = useAdult();
  const items = saved.map((k) => {
    const [t, id] = [k.slice(0, 1), k.slice(2)];
    if (t === 'l') { const l = list.find((x) => x.id === id); return l && (adult || !l.adult_only) ? { k, node: <Row key={k} l={l} s={scores[l.id]} /> } : null; }
    if (t === 's') { const e = SPORT_EVENTS.find((x) => x.id === id); return e ? { k, node: <Link key={k} className="card" href={`/sports/#${e.id}`}><span className="big name">{e.name}</span><span className="sub">{e.start} · {e.venue}, {e.city}</span></Link> } : null; }
    if (t === 'p') { const l = list.find((x) => x.id === id && x.kind === 'event'); if (l && (adult || !l.adult_only)) return { k, node: <Row key={k} l={l} s={scores[l.id]} href={`/spot/?id=party:${l.id}`} /> }; const p = adult ? sampleParties().find((x) => x.id === id) : undefined; return p ? { k, node: <Link key={k} className="card" href={`/spot/?id=party:${p.id}`}><span className="big name">{p.name}</span><span className="sub">{p.date} · {p.venue}, {p.city} <i className="tag sample">Sample</i></span></Link> } : null; }
    if (t === 'o') { const o = OUTLETS.find((x) => x.id === id); return o ? { k, node: <Link key={k} className="card" href={`/spot/?id=shop:${o.id}`}><span className="big name">{o.name}</span><span className="sub">{o.city} · Shopping</span></Link> } : null; }
    return null;
  }).filter((x): x is { k: string; node: React.ReactElement } => !!x);
  return (<>
    <h1>My list</h1>
    <p className="sub">Saved on this phone only. Tap the heart on any place, party or event to add it.</p>
    {loading && <p>Loading...</p>}
    {!loading && !items.length && <p>Nothing saved yet. Try <Link href="/explore/"><u>Explore</u></Link> or <Link href="/sports/"><u>Sports &amp; outdoors</u></Link>.</p>}
    {items.map((x) => <div key={x.k}>{x.node}<div className="actions"><Heart k={x.k} name="this item" /></div></div>)}
  </>);
}
