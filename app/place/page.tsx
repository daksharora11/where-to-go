'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { db, useListings, useUser, useAdult } from '@/lib/supabase';
import { price, Stars } from '@/lib/ui';
import { Cover } from '@/lib/art';
import { localityOf } from '@/lib/localities';
import { ratingOf, sampleReviews, sampleBreakdown, tagsOf, priceLevel } from '@/lib/reviews';
import { useFeed, postError, type Update } from '@/lib/buzz';
import { ago } from '@/lib/live';
import { PulseCard } from '@/lib/pulse-ui';
import { Heart, MapsLink, AddToCal } from '@/lib/saved';

function Place() {
  const id = useSearchParams().get('id');
  const { list, scores, loading, error } = useListings();
  const user = useUser();
  const [adult, setAdult] = useAdult();
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState('');
  const feed = useFeed<Update>('live_updates');
  const l = list.find((x) => x.id === id);
  if (loading) return <p>Loading...</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!l) return <p>That listing is gone. <Link href="/explore/"><u>Back to Explore</u></Link></p>;
  if (l.adult_only && !adult) return (<><h1>19+ only</h1><p>Confirm your age to see this.</p><button className="btn" onClick={() => setAdult(true)}>I am 19 or older</button></>);
  const s = scores[l.id];
  const recent = feed.rows.filter((u) => u.place === `place:${l.id}`);
  async function say(body: string) {
    const { error } = await db.from("updates").insert({ place: `place:${l!.id}`, body });
    setMsg(error ? postError(error) : 'Thanks. It shows for 6 hours.'); feed.reload();
  }
  async function report(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await db.from('flags').insert({ listing_id: l!.id, reason });
    setMsg(error ? 'Could not send. Please try again.' : 'Thanks. We will check it.');
    if (!error) setReason('');
  }
  return (<>
    <div className="hero"><Cover l={l} wide className="heroart" /><div className="herobar"><h1>{l.name}</h1>
      <span className="sub" style={{ color: '#F4F1EA' }}>{[l.kind === 'place' ? localityOf(l).name : '', [l.address, l.city].filter(Boolean).join(', ')].filter(Boolean).join(' · ')}</span></div></div>
    <div className="cardtop">{l.kind === 'place' ? <Stars r={ratingOf(l, s)} big /> : <span className="tag">{l.adult_only ? '19+ party' : 'Event'}</span>}
      <b className="big" style={{ fontSize: 22 }}>{price(l)}{l.event_date ? ` · ${l.event_date}` : ''}</b></div>
    <div className="pills">{[priceLevel(l), l.music ?? '', ...tagsOf(l)].filter(Boolean).map((t) => <span className="pill" key={t}>{t}</span>)}</div>
    <p className="sub">{[l.price_note, l.indoor ? 'Indoors' : 'Outdoors', 'Check hours before you go.'].filter(Boolean).join(' · ')}</p>
    <div className="actions"><Heart k={`l:${l.id}`} name={l.name} /><MapsLink parts={[l.name, l.address, l.city, 'Ontario']} />{l.event_date && <AddToCal e={{ id: l.id, title: l.name, start: l.event_date, where: [l.address, l.city].filter(Boolean).join(', '), note: l.price_note, url: l.source_url }} />}</div>
    <h2>Photos</h2>
    <div className="photos">{[0, 1, 2].map((v) => <div className="photo" key={v}><Cover l={l} variant={v} wide /></div>)}</div>
    <span className="sub">Illustrations for now. Member photos will go here.</span>
    {s?.score != null ? <div>
      {[['Overall', s.score], ['Value', s.value_score], ['Service', s.service], ['Safety', s.safety], ['How crowded (1 empty, 5 packed)', s.crowd]].map(([k, v]) => <div className="line" key={k as string}><span>{k}</span><b>{v}</b></div>)}
      <span className="sub">{s.raters} people · latest visit {s.latest}</span></div>
      : sampleBreakdown(l).length ? <div>
        {sampleBreakdown(l).map(([k, v]) => <div className="line" key={k}><span>{k}</span><b>{v}</b></div>)}
        <span className="sub">Sample ratings so you can see how this will look.</span></div>
      : <div className="box">Not enough ratings yet ({s?.raters ?? 0} of 5 people).</div>}
    {s?.score == null && sampleReviews(l).length > 0 && <>
      <h2>Reviews</h2>
      <p className="sub">Sample reviews so you can see how this will look. Real reviews from members replace them.</p>
      {sampleReviews(l).map((r) => <div className="review" key={r.who}>
        <div className="top"><b>{r.who}</b><span><span aria-label={`${r.stars} out of 5`}>{'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)}</span> <i className="tag sample">Sample</i></span></div>
        <span>{r.text}</span><span className="sub">{r.when}</span></div>)}
    </>}
    {l.kind === 'place' && <PulseCard l={l} />}
    <h2>Open right now?</h2>
    {recent.length ? recent.map((u) => <div className="box" key={u.id}>{u.body}<span className="sub">{ago(u.created_at)}</span></div>) : <p className="sub">No reports in the last 6 hours. Hours here are not verified, so check before you go.</p>}
    {user && feed.ready !== false ? <div className="chips">{['Closed early', 'Still open late', 'Kitchen closed', 'Long wait'].map((t) => <button key={t} className="chip" onClick={() => say(t)}>{t}</button>)}</div> : !user ? <Link className="ghost" href="/signin/">Sign in to report</Link> : null}
    <Link className="btn" href={`/rate/?id=${l.id}`}>Been there? Rate it</Link>
    {l.source_url && <p className="sub">Details from <a href={l.source_url} target="_blank" rel="noopener"><u>this source</u></a>{l.checked_on ? `, checked ${l.checked_on}` : ''}.</p>}
    {user ? <form onSubmit={report}><label>Something wrong?<input value={reason} onChange={(e) => setReason(e.target.value)} minLength={3} maxLength={300} required /></label><button className="ghost">Report this listing</button></form>
      : <Link className="ghost" href="/signin/">Sign in to report a problem</Link>}
    {msg && <p role="status">{msg}</p>}
  </>);
}
export default function Page() { return <Suspense><Place /></Suspense>; }
