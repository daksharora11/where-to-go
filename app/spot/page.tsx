'use client';
import Link from 'next/link';
import { Heart, MapsLink, AddToCal } from '@/lib/saved';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { OUTLETS, sampleParties, typicalCrowd, DEMO } from '@/lib/demo';
import { useLive, lineText, ago, CROWD, PARKING, DEALS, SALES, MUSIC, AGES, MIX } from '@/lib/live';
import { Meter, Tag } from '@/lib/live-ui';
import { db, useListings, useUser, useAdult } from '@/lib/supabase';
import { Chips } from '@/lib/ui';
import { Cover } from '@/lib/art';
import { LocScene } from '@/lib/hub';
import type { Area } from '@/lib/planner';
import { Share } from '@/lib/share';

type Vote = Record<string, string>;
const scale = (words: string[]) => words.slice(1);
const FIVE = ['1', '2', '3', '4', '5'];
const LINES: Record<string, number> = { 'No line': 0, '5 min': 5, '15 min': 15, '30 min': 30, '45+ min': 45 };
const SAMPLE_TALK: Record<string, string[]> = {
  's-monday': ['Easy crowd, could hear each other.', 'DJ got better after 11.'],
  's-desi': ['Dhol set was the highlight.', 'Line moved fast before 11.'],
  's-afro': ['Floor was full by midnight.', 'Coat check saved us.'],
};

function Spot() {
  const id = useSearchParams().get('id') ?? '';
  const [kind, key] = [id.split(':')[0], id.slice(id.indexOf(':') + 1)];
  const { list, loading } = useListings();
  const live = useLive();
  const user = useUser();
  const [adult, setAdult] = useAdult();
  const [vote, setVote] = useState<Vote>({});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [more, setMore] = useState(false);
  useEffect(() => { setVote({}); setMsg(''); setMore(false); }, [id]);

  const party = kind === 'party';
  const outlet = party ? null : OUTLETS.find((o) => o.id === key);
  const ev = party ? sampleParties().find((p) => p.id === key) ?? null : null;
  const row = party && !ev ? list.find((l) => l.id === key && l.kind === 'event') : null;
  if (!outlet && !ev && !row) return loading ? <p>Loading...</p> : <p>Not found. <Link href="/live/"><u>Back to Live</u></Link></p>;
  if (party && !adult) return (<><h1>19+ only</h1><button className="btn" onClick={() => setAdult(true)}>I am 19 or older</button></>);

  const name = outlet?.name ?? ev?.name ?? row!.name;
  const date = ev?.date ?? row?.event_date ?? '';
  const today = new Date().toLocaleDateString('en-CA');
  const happening = !party || date === today;
  const l = happening ? live.get(id) : null;
  const set = (k: string) => (v: string) => setVote({ ...vote, [k]: v });
  const num = (k: string, words?: string[]) => (vote[k] ? (words ? words.indexOf(vote[k]) : Number(vote[k])) : null);

  async function send(quick?: number) {
    setBusy(true); setMsg('');
    const { error } = await db.from('live_reports').insert({
      target: id, crowd: quick ?? num('crowd', CROWD), vibe: num('vibe'), line_min: vote.line ? LINES[vote.line] : null,
      parking: num('parking', PARKING), deals: num('deals', DEALS), stock: num('stock'), dj: num('dj'), value_score: num('value'),
      sale: vote.sale || null, music: vote.music || null, age_band: vote.age || null, mix: vote.mix || null,
    });
    setBusy(false);
    if (error) return setMsg(error.code === '23505' ? 'You just reported here. Try again in 15 minutes.' : 'Could not send. Please try again.');
    setVote({}); setMsg('Thanks. Your report is live for one hour.'); live.reload();
  }
  const hours = party ? [21, 22, 23, 0, 1] : [11, 13, 15, 17, 19];

  return (<>
    <Link className="ghost" href="/live/">&larr; All live</Link>
    <div className="hero">
      {outlet ? <LocScene photoKey={`shop:${outlet.id}`} width={960} credit loc={{ id: outlet.id, name: outlet.name, city: outlet.city as Area, kind: outlet.indoor ? (outlet.id === 'eaton' ? 'skyline' : 'mall') : 'market', blurb: '' }} className="heroart" />
        : <Cover l={{ id, name, type: 'Night out', kind: 'event', music: ev?.music ?? row?.music ?? row?.occasion ?? '' }} wide className="heroart" />}
      <div className="herobar"><h1>{name}</h1>
      <b>{outlet ? `${outlet.city} · ${outlet.known}` : `${ev?.venue ?? row!.address}, ${ev?.city ?? row!.city}`}</b>
      {outlet?.rail && <b>{outlet.rail}</b>}
      {party && <b>{date === today ? 'Tonight' : new Date(`${date}T12:00`).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' })}{ev ? ` · ${ev.time} · $${ev.price} · ${ev.music}` : ''}</b>}</div></div>
    {happening && <div className="quick">
      {live.ready === false ? <div className="box">Voting opens once the live database file is added.</div> : !user ? <Link className="btn" href="/signin/">Sign in to report</Link> : <>
        <b>How busy is it? One tap sends it.</b>
        <div className="taps">{([['Quiet', 2], ['Busy', 4], ['Packed', 5]] as const).map(([word, n]) => <button key={word} className="tap" disabled={busy} onClick={() => send(n)}>{word}</button>)}</div>
      </>}
      {msg && <p role="status">{msg}</p>}
    </div>}
    <div className="actions"><Heart k={party ? `p:${key}` : `o:${key}`} name={name} /><MapsLink parts={[ev ? ev.venue : name, ev ? ev.city : outlet ? outlet.city : row ? row.city : '', 'Ontario']} />{ev && <AddToCal e={{ id: ev.id, title: ev.name, start: ev.date, time: ev.time, where: `${ev.venue}, ${ev.city}`, note: ev.blurb }} />}</div>
    <div className="chips"><Share text={l && !l.sample && l.crowd ? `${name} is ${CROWD[Math.round(l.crowd)].toLowerCase()} right now.` : `Check how busy ${name} is.`} label={party ? 'Share this party' : 'Share this spot'} /></div>
    {ev && <><p>{ev.blurb} <span className="tag sample">Sample event</span></p><p className="sub">{ev.tips.join(' · ')}</p></>}
    {(ev || row?.lineup) && <><h2>Lineup</h2>{ev ? ev.lineup.map(([t, n]) => <div className="line" key={t}><span>{t}</span><b>{n}</b></div>) : <p>{row!.lineup}</p>}</>}

    <h2>Right now</h2>
    {!happening ? <div className="box">Live tracking opens on the night.</div> : <div className="box">
      <span className="cardtop"><Tag l={l} />{l && !l.closed && <span className="sub">{l.reports} reports · updated {ago(l.latest)}</span>}</span>
      {l?.closed ? <span>Likely closed at this hour. If you are there, your report will show.</span> : l ? <>
        <Meter label="Crowd" value={l.crowd} text={l.crowd ? CROWD[Math.round(l.crowd)] : '-'} />
        <Meter label="Vibe" value={l.vibe} />
        {party ? <><Meter label="DJ" value={l.dj} /><Meter label="Value" value={l.value} /></> : <><Meter label="Parking" value={l.parking} text={l.parking ? PARKING[Math.round(l.parking)] : '-'} /><Meter label="Deals" value={l.deals} /><Meter label="Sizes left" value={l.stock} /></>}
        <div className="line"><span>{party ? 'Door line' : 'Checkout line'}</span><b>{lineText(l.line)}</b></div>
        {party ? <><div className="line"><span>Playing</span><b>{l.music ?? '-'}</b></div><div className="line"><span>Mostly aged</span><b>{l.age ?? '-'}</b></div>
          <div className="line"><span>Crowd mix</span><b>{l.mix ?? 'Needs 10 reports'}</b></div></> : <div className="line"><span>Sale type</span><b>{l.sale ?? '-'}</b></div>}
      </> : <span>No reports in the last hour. Be the first.</span>}
    </div>}

    <h2>Typical {party ? 'night' : 'day'}</h2>
    {DEMO ? <div className="box">{hours.map((h) => <Meter key={h} label={`${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`} value={typicalCrowd(id, h)} text={CROWD[typicalCrowd(id, h)]} />)}<span className="tag sample">Sample pattern</span></div> : <p className="sub">Not enough history yet.</p>}

    {outlet && <><h2>Price check</h2>{outlet.prices.map(([item, lo, hi]) => <div className="line" key={item}><span>{item}</span><b>${lo} to ${hi}</b></div>)}<span className="tag sample">Sample prices</span></>}

    {ev && SAMPLE_TALK[ev.id] && <><h2>What people said</h2>{SAMPLE_TALK[ev.id].map((t) => <div className="box" key={t}>{t}<span className="tag sample">Sample comment</span></div>)}</>}

    {happening && user && live.ready !== false && !more && <button className="ghost" onClick={() => setMore(true)}>{party ? 'Add details instead (DJ, vibe, line)' : 'Add details instead (parking, deals, line)'}</button>}
    {happening && more && <><h2>Vote what you see</h2>
      <div className="voting">
          <Chips label="Crowd" options={scale(CROWD)} value={vote.crowd ?? ''} onPick={set('crowd')} />
          <Chips label="Vibe (1 flat, 5 unreal)" options={FIVE} value={vote.vibe ?? ''} onPick={set('vibe')} />
          <Chips label={party ? 'Door line' : 'Checkout line'} options={Object.keys(LINES)} value={vote.line ?? ''} onPick={set('line')} />
          {party ? <>
            <Chips label="DJ" options={FIVE} value={vote.dj ?? ''} onPick={set('dj')} />
            <Chips label="Value for money" options={FIVE} value={vote.value ?? ''} onPick={set('value')} />
            <Chips label="Playing" options={MUSIC} value={vote.music ?? ''} onPick={set('music')} />
            <Chips label="Mostly aged" options={AGES} value={vote.age ?? ''} onPick={set('age')} />
            <Chips label="Crowd mix" options={MIX} value={vote.mix ?? ''} onPick={set('mix')} />
          </> : <>
            <Chips label="Parking" options={scale(PARKING)} value={vote.parking ?? ''} onPick={set('parking')} />
            <Chips label="Deals" options={scale(DEALS)} value={vote.deals ?? ''} onPick={set('deals')} />
            <Chips label="Sizes left (1 gone, 5 plenty)" options={FIVE} value={vote.stock ?? ''} onPick={set('stock')} />
            <Chips label="Sale type" options={SALES} value={vote.sale ?? ''} onPick={set('sale')} />
          </>}
          <button className="btn" disabled={busy || !vote.crowd} onClick={() => send()}>{vote.crowd ? 'Send live report' : 'Pick the crowd level first'}</button>
        </div>
    </>}
  </>);
}
export default function Page() { return <Suspense><Spot /></Suspense>; }
