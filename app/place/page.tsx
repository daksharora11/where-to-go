'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { db, useListings, useUser, useAdult } from '@/lib/supabase';
import { price } from '@/lib/ui';

function Place() {
  const id = useSearchParams().get('id');
  const { list, scores, loading, error } = useListings();
  const user = useUser();
  const [adult, setAdult] = useAdult();
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState('');
  const l = list.find((x) => x.id === id);
  if (loading) return <p>Loading...</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!l) return <p>That listing is gone. <Link href="/explore/"><u>Back to Explore</u></Link></p>;
  if (l.adult_only && !adult) return (<><h1>19+ only</h1><p>Confirm your age to see this.</p><button className="btn" onClick={() => setAdult(true)}>I am 19 or older</button></>);
  const s = scores[l.id];
  async function report(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await db.from('flags').insert({ listing_id: l!.id, reason });
    setMsg(error ? 'Could not send. Please try again.' : 'Thanks. We will check it.');
    if (!error) setReason('');
  }
  return (<>
    <div className="block pink"><h1 style={{ fontSize: 38 }}>{l.name}</h1><b>{l.address}, {l.city}</b><span className="big" style={{ fontSize: 26 }}>{price(l)}{l.event_date ? ` · ${l.event_date}` : ''}</span></div>
    <p className="sub">{[l.price_note, l.indoor ? 'Indoors' : 'Outdoors', 'Check hours before you go.'].filter(Boolean).join(' · ')}</p>
    {s?.score != null ? <div>
      {[['Overall', s.score], ['Value', s.value_score], ['Service', s.service], ['Safety', s.safety], ['How crowded (1 empty, 5 packed)', s.crowd]].map(([k, v]) => <div className="line" key={k as string}><span>{k}</span><b>{v}</b></div>)}
      <span className="sub">{s.raters} people · latest visit {s.latest}</span></div>
      : <div className="box">Not enough ratings yet ({s?.raters ?? 0} of 5 people).</div>}
    <Link className="btn" href={`/rate/?id=${l.id}`}>Been there? Rate it</Link>
    {l.source_url && <p className="sub">Details from <a href={l.source_url} target="_blank" rel="noopener"><u>this source</u></a>{l.checked_on ? `, checked ${l.checked_on}` : ''}.</p>}
    {user ? <form onSubmit={report}><label>Something wrong?<input value={reason} onChange={(e) => setReason(e.target.value)} minLength={3} maxLength={300} required /></label><button className="ghost">Report this listing</button></form>
      : <Link className="ghost" href="/signin/">Sign in to report a problem</Link>}
    {msg && <p role="status">{msg}</p>}
  </>);
}
export default function Page() { return <Suspense><Place /></Suspense>; }
