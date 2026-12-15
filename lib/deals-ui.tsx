'use client';
import Link from 'next/link';
import { useState } from 'react';
import { OUTLETS } from './demo';
import { ago } from './live';
import { db, useUser } from './supabase';
import { useFeed, isRare, isGone, isConfirmed, rarity, cutoff, report, postError, type Deal } from './buzz';
import { Chips } from './ui';
import { Share } from './share';

export function RareDeals() {
  const { rows, ready, reload } = useFeed<Deal>('live_deals');
  const user = useUser();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ store: '', mall: OUTLETS[0].name, percent: '', what: '' });
  const [msg, setMsg] = useState('');
  const rare = rows.filter((d) => isRare(d) && !isGone(d)).sort((a, b) => rarity(b) - rarity(a));
  const mallName = (id: string) => OUTLETS.find((o) => o.id === id)?.name ?? id;
  const pct = Number(f.percent);

  async function vote(d: Deal, still_there: boolean) {
    const { error } = await db.from('deal_votes').upsert({ deal_id: d.id, still_there }, { onConflict: 'deal_id,user_id' });
    setMsg(error ? postError(error) : 'Thanks for checking.'); reload();
  }
  async function send(e: React.FormEvent) {
    e.preventDefault();
    const mall = OUTLETS.find((o) => o.name === f.mall)!.id;
    const { error } = await db.from('deals').insert({ store: f.store.trim(), mall, percent: pct, what: f.what.trim() });
    if (error) return setMsg(postError(error));
    setF({ ...f, store: '', percent: '', what: '' }); setOpen(false); setMsg(pct >= cutoff(f.store) ? 'Posted. It is confirmed once 3 other people see it too.' : 'Posted under All deals.'); reload();
  }
  const card = (d: Deal) => (
    <div className="card" key={d.id}>
      <span className="cardtop"><span className="big name">{d.store}</span><span className={`pct ${isRare(d) ? '' : 'plain'}`}>{isRare(d) ? 'RARE · ' : ''}{d.percent}% off</span></span>
      <span>{d.what}</span>
      <span className="sub">{mallName(d.mall)} · {ago(d.created_at)} · {d.yes} saw it{d.gone ? `, ${d.gone} say gone` : ''}</span>
      {d.sample ? <span className="tag sample">Sample</span> : <div className="chips">
        <Share text={`${d.percent}% off at ${d.store}, ${mallName(d.mall)}: ${d.what}. Seen by shoppers, check in store.`} />
        {user && <><button className="chip" onClick={() => vote(d, true)}>Still there</button><button className="chip" onClick={() => vote(d, false)}>It&apos;s gone</button>
        <button className="chip" onClick={async () => { setMsg(await report('deal', d.id)); reload(); }}>Report</button></>}</div>}
    </div>);
  const regular = rows.filter((d) => !isRare(d) && !isGone(d)).sort((a, b) => b.percent - a.percent);
  const confirmed = rare.filter(isConfirmed), unchecked = rare.filter((d) => !isConfirmed(d));

  return (<section aria-label="Rare deals">
    <h2>Rare deals</h2>
    <p className="sub">Rare means unusual for that store. A store that is always on sale needs a much bigger cut to earn the RARE badge. Everything else is under All deals.</p>
    {confirmed.length ? confirmed.map(card) : <p className="sub">No confirmed rare deals yet.</p>}
    {unchecked.length > 0 && <><h3>Needs a second look</h3>{unchecked.map(card)}</>}
    {regular.length > 0 && <><h3>All deals</h3>{regular.map(card)}</>}
    {ready === false ? <p className="sub">Posting opens once phase3.sql is run (see README).</p>
      : !user ? <Link className="ghost" href="/signin/">Sign in to post or confirm a deal</Link>
      : !open ? <button className="btn" onClick={() => setOpen(true)}>Post a deal you saw</button>
      : <form className="voting" onSubmit={send}>
        <label>Store<input required minLength={2} maxLength={40} value={f.store} onChange={(e) => setF({ ...f, store: e.target.value })} /></label>
        <Chips label="Mall" options={OUTLETS.map((o) => o.name)} value={f.mall} onPick={(mall) => setF({ ...f, mall })} />
        <label>Percent off<input required type="number" min={5} max={90} value={f.percent} onChange={(e) => setF({ ...f, percent: e.target.value })} /></label>
        <label>What is on sale<input required minLength={4} maxLength={80} value={f.what} onChange={(e) => setF({ ...f, what: e.target.value })} /></label>
        {f.store && pct > 0 && pct < cutoff(f.store) && <p className="sub">That is a normal sale for this store, so it will be listed under All deals. It needs {cutoff(f.store)}% or more to count as rare.</p>}
        <button className="btn" disabled={!f.store || !(pct >= 5)}>Post deal</button>
      </form>}
    {msg && <p role="status">{msg}</p>}
  </section>);
}
