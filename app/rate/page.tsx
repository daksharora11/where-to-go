'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { db, useListings, useUser, useAdult } from '@/lib/supabase';
import { Row } from '@/lib/ui';

const FIELDS = [['overall', 'Overall vibe'], ['value_score', 'Value for money'], ['service', 'Service'], ['safety', 'Felt safe'], ['crowd', 'How crowded? (empty to packed)']] as const;

function Rate() {
  const id = useSearchParams().get('id');
  const { list, scores, loading, error } = useListings();
  const user = useUser();
  const [adult] = useAdult();
  const [v, setV] = useState<Record<string, number>>({ overall: 3, value_score: 3, service: 3, safety: 3, crowd: 3 });
  const [comment, setComment] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'sent' | 'failed'>('idle');
  const l = list.find((x) => x.id === id);
  if (loading || user === undefined) return <p>Loading...</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!l) return (<><h1>Rate</h1><p>Where did you go?</p>{list.filter((x) => adult || !x.adult_only).map((x, i) => <Row key={x.id} l={x} s={scores[x.id]} i={i} href={`/rate/?id=${x.id}`} />)}</>);
  if (!user) return (<><h1>{l.name}</h1><p>Sign in to rate. It keeps ratings to one per person per visit.</p><Link className="btn" href="/signin/">Sign in</Link></>);
  async function send(e: React.FormEvent) {
    e.preventDefault(); setState('busy');
    const { error } = await db.from('ratings').upsert({ ...v, comment, listing_id: l!.id, user_id: user!.id, visit_date: new Date().toLocaleDateString('en-CA') },
      { onConflict: 'user_id,listing_id,visit_date' });
    setState(error ? 'failed' : 'sent');
  }
  return (<>
    <h1>How was it?</h1><p>{l.name}, today</p>
    <form onSubmit={send}>
      {FIELDS.map(([k, t]) => <label key={k}>{t}: {v[k]} of 5<input type="range" min={1} max={5} value={v[k]} onChange={(e) => { setV({ ...v, [k]: Number(e.target.value) }); setState('idle'); }} /></label>)}
      <label>Comment (optional, only the app owner sees it)<input value={comment} maxLength={140} onChange={(e) => setComment(e.target.value)} /></label>
      {state === 'sent' && <div className="stamp big" role="status">Locked in</div>}
      {state === 'failed' && <p role="alert">Could not save. Please try again.</p>}
      <button className="btn" disabled={state === 'busy'}>Drop my rating</button>
    </form>
  </>);
}
export default function Page() { return <Suspense><Rate /></Suspense>; }
