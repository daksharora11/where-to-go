'use client';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { db } from '@/lib/supabase';
import { Share } from '@/lib/share';

type Plan = { title: string; note: string; total: number; stops: { name: string; city: string; at: string; price: number }[] };
type Row = { plans: Plan[]; votes: number[] };

function Group() {
  const id = useSearchParams().get('id') ?? '';
  const [row, setRow] = useState<Row | null | undefined>(undefined);
  const [mine, setMine] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    if (!id) return setRow(null);
    const { data, error } = await db.rpc('group_plan', { p_id: id });
    if (error) { setMsg('Group voting is not set up yet.'); return setRow(null); }
    setRow((data as Row[])[0] ?? null);
  }, [id]);
  useEffect(() => {
    try { const v = localStorage.getItem(`gv:${id}`); if (v !== null) setMine(Number(v)); } catch {}
    load(); const t = setInterval(load, 15000); return () => clearInterval(t);
  }, [id, load]);

  async function vote(choice: number) {
    let voter = '';
    try { voter = localStorage.getItem('voter') ?? ''; if (!voter) { voter = crypto.randomUUID(); localStorage.setItem('voter', voter); } } catch { voter = crypto.randomUUID(); }
    const { error } = await db.rpc('cast_group_vote', { p_id: id, p_voter: voter, p_choice: choice });
    if (error) return setMsg(error.message.includes('expired') ? 'This vote has closed.' : 'Could not send your vote.');
    setMine(choice); try { localStorage.setItem(`gv:${id}`, String(choice)); } catch {}
    setMsg('Vote counted. You can change it any time.'); load();
  }
  if (row === undefined) return <p>Loading...</p>;
  if (!row) return <><h1>Group vote</h1><p>{msg || 'This link has expired or does not exist. Group links last 24 hours.'}</p></>;
  const total = row.votes.reduce((a, b) => a + b, 0);
  return (<>
    <h1>Pick a plan</h1>
    <p className="sub">Tap the one you want. Votes update live. {total} so far.</p>
    {row.plans.map((p, i) => (
      <div className="card" key={i}>
        <span className="cardtop"><span className="big name">{p.title}</span><b>{total ? Math.round((row.votes[i] / total) * 100) : 0}%</b></span>
        <span className="sub">{p.note} About ${p.total} each.</span>
        {p.stops.map((s, j) => <span key={j}>{s.at} · {s.name} <span className="sub">({s.city})</span></span>)}
        <button className={`option ${mine === i ? 'on' : ''}`} onClick={() => vote(i)}><i style={{ width: `${total ? (row.votes[i] / total) * 100 : 0}%` }} /><span>{mine === i ? 'Your pick' : 'Vote for this'}</span><b>{row.votes[i]}</b></button>
      </div>))}
    {msg && <p role="status">{msg}</p>}
    <div className="chips"><Share text="Which plan should we do? Tap your pick." /></div>
    <p className="sub">Times and travel are estimates. Check hours and prices before you go.</p>
  </>);
}
export default function Page() { return <Suspense><Group /></Suspense>; }
