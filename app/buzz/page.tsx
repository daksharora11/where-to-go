'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { OUTLETS, sampleParties } from '@/lib/demo';
import { ago } from '@/lib/live';
import { db, useUser, useAdult } from '@/lib/supabase';
import { useFeed, report, postError, type Poll, type Update } from '@/lib/buzz';
import { Chips } from '@/lib/ui';
import { Share } from '@/lib/share';

export default function BuzzPage() {
  const [tab, setTab] = useState('Polls');
  const polls = useFeed<Poll>('live_polls');
  const updates = useFeed<Update>('live_updates');
  const user = useUser();
  const [adult] = useAdult();
  const [msg, setMsg] = useState('');
  const [q, setQ] = useState('');
  const [opts, setOpts] = useState(['', '']);
  const [body, setBody] = useState('');
  const [place, setPlace] = useState(OUTLETS[0].name);
  const [mine, setMine] = useState<Record<number, number>>({});
  const [parties, setParties] = useState<ReturnType<typeof sampleParties>>([]);
  useEffect(() => setParties(sampleParties()), []);

  const places: [string, string][] = [...OUTLETS.map((o): [string, string] => [`shop:${o.id}`, o.name]),
    ...(adult ? parties.map((p): [string, string] => [`party:${p.id}`, p.name]) : [])];
  const nameOf = (id: string) => places.find((p) => p[0] === id)?.[1] ?? (id.startsWith('party:') ? 'A party' : id.startsWith('place:') ? 'A venue' : 'A store');
  const ready = tab === 'Polls' ? polls.ready : updates.ready;

  async function vote(p: Poll, i: number) {
    if (p.sample) return setMsg('That is a sample poll.');
    const { error } = await db.from('poll_votes').insert({ poll_id: p.id, choice: i + 1 });
    if (error) return setMsg(postError(error));
    setMine({ ...mine, [p.id]: i }); setMsg('Vote counted.'); polls.reload();
  }
  async function addPoll(e: React.FormEvent) {
    e.preventDefault();
    const options = opts.map((o) => o.trim()).filter(Boolean);
    if (options.length < 2) return setMsg('Add at least two answers.');
    const { error } = await db.from('polls').insert({ question: q.trim(), options });
    if (error) return setMsg(postError(error));
    setQ(''); setOpts(['', '']); setMsg('Your poll is up for 12 hours.'); polls.reload();
  }
  async function addUpdate(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await db.from('updates').insert({ place: places.find((p) => p[1] === place)![0], body: body.trim() });
    if (error) return setMsg(postError(error));
    setBody(''); setMsg('Posted. It stays up for 6 hours.'); updates.reload();
  }
  const flag = async (kind: 'poll' | 'update', id: number) => { setMsg(await report(kind, id)); (kind === 'poll' ? polls : updates).reload(); };

  return (<>
    <h1>Buzz</h1>
    <Chips label="Show" options={['Polls', 'Updates']} value={tab} onPick={(t) => { setTab(t); setMsg(''); }} />
    {msg && <p role="status">{msg}</p>}
    {tab === 'Polls' && polls.rows.map((p) => {
      const total = p.counts.reduce((a, b) => a + b, 0);
      return (<div className="card" key={p.id}>
        <span className="cardtop"><b>{p.question}</b>{p.sample && <span className="tag sample">Sample</span>}</span>
        {p.options.map((o, i) => { const share = total ? Math.round((p.counts[i] / total) * 100) : 0; return (
          <button key={o + i} className={`option ${mine[p.id] === i ? 'on' : ''}`} disabled={!user && !p.sample} onClick={() => vote(p, i)}>
            <i style={{ width: `${share}%` }} /><span>{o}</span><b>{share}%</b></button>); })}
        <span className="sub">{total} votes · {ago(p.created_at)}</span>
        {!p.sample && <div className="chips"><Share text={`Vote: ${p.question}`} />{user && <button className="chip" onClick={() => flag('poll', p.id)}>Report</button>}</div>}
      </div>);
    })}
    {tab === 'Updates' && (updates.rows.filter((u) => adult || !u.place.startsWith('party:')).length
      ? updates.rows.filter((u) => adult || !u.place.startsWith('party:')).map((u) => (
        <div className="card" key={u.id}>
          <span className="cardtop"><Link href={u.place.startsWith('place:') ? `/place/?id=${u.place.slice(6)}` : `/spot/?id=${u.place}`}><b><u>{nameOf(u.place)}</u></b></Link>{u.sample && <span className="tag sample">Sample</span>}</span>
          <span>{u.body}</span><span className="sub">{ago(u.created_at)}</span>
          {!u.sample && user && <button className="chip" onClick={() => flag('update', u.id)}>Report</button>}
        </div>))
      : <p>No updates in the last 6 hours. Post the first one.</p>)}

    {tab === 'Updates' && !adult && <p className="sub">Party updates show once you confirm you are 19+ in Profile.</p>}

    {ready === false ? <p className="sub">Posting opens once phase3.sql is run (see README).</p>
      : !user ? <Link className="btn" href="/signin/">Sign in to vote or post</Link>
      : tab === 'Polls' ? <form className="voting" onSubmit={addPoll}>
        <h2>Ask the city</h2>
        <label>Question<input required minLength={8} maxLength={100} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Is parking full at Vaughan Mills?" /></label>
        {opts.map((o, i) => <label key={i}>Answer {i + 1}<input required={i < 2} maxLength={30} value={o} onChange={(e) => setOpts(opts.map((x, j) => (j === i ? e.target.value : x)))} /></label>)}
        {opts.length < 4 && <button type="button" className="ghost" onClick={() => setOpts([...opts, ''])}>Add an answer</button>}
        <button className="btn">Post poll</button>
      </form> : <form className="voting" onSubmit={addUpdate}>
        <h2>Share what you see</h2>
        <Chips label="Where" options={places.map((p) => p[1])} value={place} onPick={setPlace} />
        <label>Update<textarea required minLength={4} maxLength={140} rows={2} value={body} onChange={(e) => setBody(e.target.value)} /></label>
        <p className="sub">No names or photos of other people.</p>
        <button className="btn">Post update</button>
      </form>}
  </>);
}
