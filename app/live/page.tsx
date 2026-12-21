'use client';
import Link from 'next/link';
import { useState } from 'react';
import { OUTLETS, sampleParties } from '@/lib/demo';
import { useLive, lineText, PARKING, CROWD } from '@/lib/live';
import { Meter, Tag } from '@/lib/live-ui';
import { RareDeals } from '@/lib/deals-ui';
import { useListings, useAdult } from '@/lib/supabase';
import { Chips } from '@/lib/ui';
import { Cover } from '@/lib/art';
import { LocScene } from '@/lib/hub';
import type { Area } from '@/lib/planner';

const when = (d: string) => (d === new Date().toLocaleDateString('en-CA') ? 'Tonight' : new Date(`${d}T12:00`).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' }));

export default function LivePage() {
  const live = useLive();
  const { list } = useListings();
  const [adult, setAdult] = useAdult();
  const [tab, setTab] = useState('Shopping');
  const [sort, setSort] = useState('Least busy');
  const events = list.filter((l) => l.kind === 'event').map((l) => ({ id: l.id, name: l.name, venue: l.address, city: l.city, date: l.event_date ?? '', price: l.price_from, music: l.music ?? l.occasion ?? '' }));
  const parties = [...events, ...sampleParties()].sort((a, b) => a.date.localeCompare(b.date));
  const outlets = [...OUTLETS].sort((a, b) => {
    const [x, y] = [live.get(`shop:${a.id}`), live.get(`shop:${b.id}`)];
    return sort === 'Least busy' ? (x?.crowd ?? 9) - (y?.crowd ?? 9) : (y?.deals ?? 0) - (x?.deals ?? 0);
  });
  return (<>
    <h1>Right now</h1>
    <Chips label="Tracking" options={['Shopping', 'Parties']} value={tab} onPick={setTab} />
    {live.ready === false && <p className="sub">Voting opens once the live database file is added (see README).</p>}
    <Link className="btn" href="/map/">See the 3D busy map</Link>
    {tab === 'Shopping' && <>
      <RareDeals />
      <h2>Malls right now</h2>
      <Chips label="Sort by" options={['Least busy', 'Best deals']} value={sort} onPick={setSort} />
      {outlets.map((o) => { const l = live.get(`shop:${o.id}`); return (
        <Link className="card" key={o.id} href={`/spot/?id=shop:${o.id}`}>
          <LocScene photoKey={`shop:${o.id}`} loc={{ id: o.id, name: o.name, city: o.city as Area, kind: o.indoor ? (o.id === 'eaton' ? 'skyline' : 'mall') : 'market', blurb: '' }} className="cardart" width={500} />
          <span className="cardtop"><span className="big name">{o.name}</span><Tag l={l} /></span>
          <span className="sub">{o.city} · {l?.sale ?? o.known}</span>
          {!l?.closed && <>
          <Meter label="Crowd" value={l?.crowd ?? null} text={l?.crowd ? CROWD[Math.round(l.crowd)] : '-'} />
          <Meter label="Parking" value={l?.parking ?? null} text={l?.parking ? PARKING[Math.round(l.parking)] : '-'} />
          <Meter label="Deals" value={l?.deals ?? null} />
          <span className="sub">Checkout line: {lineText(l?.line ?? null)}</span>
          </>}
        </Link>); })}
    </>}
    {tab === 'Parties' && (!adult ? <><p>Party listings are 19+.</p><button className="btn" onClick={() => setAdult(true)}>I am 19 or older</button></> :
      parties.map((p) => { const id = `party:${p.id}`; const l = live.get(id); const tonight = when(p.date) === 'Tonight'; return (
        <Link className="card" key={p.id} href={`/spot/?id=${id}`}>
          <Cover l={{ id: String(p.id), name: p.name, type: 'Night out', kind: 'event', music: p.music }} wide className="cardart" />
          <span className="cardtop"><span className="big name">{p.name}</span>{tonight ? <Tag l={l} /> : <span className="tag">{when(p.date)}</span>}</span>
          <span className="sub">{p.venue}{p.venue ? ', ' : ''}{p.city} · {p.music}{p.price === null ? '' : ` · $${p.price}`}{'sample' in p ? ' · sample event' : ''}</span>
          {tonight && <><Meter label="Crowd" value={l?.crowd ?? null} text={l?.crowd ? CROWD[Math.round(l.crowd)] : '-'} /><Meter label="DJ" value={l?.dj ?? null} /><Meter label="Vibe" value={l?.vibe ?? null} /></>}
        </Link>); }))}
  </>);
}
