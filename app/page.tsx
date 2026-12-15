'use client';
import Link from 'next/link';
import { useListings, useAdult } from '@/lib/supabase';
import { Row } from '@/lib/ui';
import { OUTLETS, sampleParties } from '@/lib/demo';
import { useLive, CROWD } from '@/lib/live';
import { Tag } from '@/lib/live-ui';

export default function Home() {
  const { list, scores, loading, error } = useListings();
  const [adult] = useAdult();
  const top = list.filter((l) => adult || !l.adult_only).sort((a, b) => (scores[b.id]?.score ?? 0) - (scores[a.id]?.score ?? 0)).slice(0, 4);
  const live = useLive();
  const today = new Date().toLocaleDateString('en-CA');
  const calm = OUTLETS.map((o) => ({ o, l: live.get(`shop:${o.id}`) })).filter((x) => x.l && !x.l.closed).sort((a, b) => a.l!.crowd! - b.l!.crowd!).slice(0, 2);
  const next = adult ? sampleParties().filter((p) => p.date >= today).slice(0, 2) : [];
  return (<>
    <h1 style={{ fontSize: 64 }}>What&apos;s<br />the vibe?</h1>
    <div className="grid6">
      {[['date', 'Date', 'cyan', 3], ['friends', 'Friends', 'violet', 3], ['chill', 'Chill', 'cyan', 2], ['big', 'Go Big', 'pink', 2], ['cheap', 'Cheap', 'lime', 2]].map(([v, t, c, n]) =>
        <Link key={v} className={`tile big ${c}`} style={{ gridColumn: `span ${n}` }} href={`/quick/?v=${v}`}>{t}</Link>)}
    </div>
    <Link className="btn" href="/plan/">Plan my hangout</Link>
    {calm.length > 0 && <><h2>Least busy shopping now</h2>
      {calm.map(({ o, l }) => <Link className="card" key={o.id} href={`/spot/?id=shop:${o.id}`}><span className="cardtop"><span className="big name">{o.name}</span><Tag l={l} /></span><span className="sub">{CROWD[Math.round(l!.crowd!)]} · {l!.sale}</span></Link>)}</>}
    {next.length > 0 && <><h2>Coming up</h2>
      {next.map((p) => <Link className="card" key={p.id} href={`/spot/?id=party:${p.id}`}><span className="big name">{p.name}</span><span className="sub">{p.date === today ? 'Tonight' : p.date} · {p.city} · {p.music} · sample event</span></Link>)}</>}
    <Link className="ghost" href="/live/">See everything live</Link>
    <h2>Places to try</h2>
    {loading && <p>Loading...</p>}{error && <p role="alert">{error}</p>}
    {top.map((l, i) => <Row key={l.id} l={l} s={scores[l.id]} i={i} />)}
  </>);
}
