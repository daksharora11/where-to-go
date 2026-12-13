'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useListings, useAdult } from '@/lib/supabase';
import { AREAS, buildPlan, candidates, cost, swapStop, travelMinutes, TRAVEL_COST, type Answers, type Listing } from '@/lib/planner';
import { Chips, price } from '@/lib/ui';

const BUDGETS: Record<string, number> = { 'Under $40': 40, '$40 to $70': 70, '$70 to $100': 100, '$100+': 250 };

export default function Plan() {
  const { list, scores, loading, error } = useListings();
  const [adult] = useAdult();
  const [f, setF] = useState({ area: 'Brampton', who: 'Date', type: 'Activity', mood: 'Chill', budget: '$40 to $70', go: 'Car' });
  const [badWeather, setBad] = useState(false);
  const [stops, setStops] = useState<Listing[] | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const a: Answers = { ...f, area: f.area as Answers['area'], type: f.type as Answers['type'], budget: BUDGETS[f.budget], badWeather, adult };
  const pool = candidates(list, a, scores);
  const pick = (k: string) => (v: string) => { setF({ ...f, [k]: v }); setStops(null); };
  const build = () => { setStops(buildPlan(pool, a)); setSkipped([]); setMsg(''); };
  function swap(i: number) {
    const next = swapStop(pool, stops!, i, a, skipped);
    if (!next) return setMsg('No other place fits that slot.');
    setSkipped([...skipped, stops![i].id]); setStops(stops!.map((s, k) => (k === i ? next : s))); setMsg('');
  }
  const total = (stops ?? []).reduce((n, s) => n + cost(s), 0) + TRAVEL_COST[f.go];
  const text = () => `My plan\n${stops!.map((s, i) => `${i + 1}. ${s.name}, ${s.address}, ${s.city}`).join('\n')}`;

  if (stops) return (<>
    <button className="ghost" onClick={() => setStops(null)}>&larr; Change answers</button>
    <h1>{stops.length ? 'Your plan' : 'No match yet'}</h1>
    {!stops.length && <p>Nothing fits those answers. Try a higher budget or another way of getting there.</p>}
    {stops.length > 0 && <p className="sub">About ${Math.round(total)} each, including a ${TRAVEL_COST[f.go]} travel estimate</p>}
    {stops.map((s, i) => <div key={s.id} className="box">
      {i > 0 && <span className="sub">About {travelMinutes(stops[i - 1].city, s.city, f.go)} min from the last stop (estimate)</span>}
      <Link href={`/place/?id=${s.id}`}><span className="big name">{i + 1}. {s.name}</span></Link>
      <span>{s.city} · {s.price_from === null ? `Price not listed, budgeted at $${cost(s)}` : price(s)}</span>
      <button className="ghost" onClick={() => swap(i)}>Swap this stop</button></div>)}
    {stops.length > 0 && <div className="block cyan"><b>Why this plan</b>
      <span>Matched on {f.mood.toLowerCase()} mood, {f.who.toLowerCase()} company and {f.type.toLowerCase()}, starting from {f.area}.{badWeather ? ' Indoor places only.' : ''}</span>
      <span>Check hours and prices with each place before you go.</span></div>}
    {stops.length > 0 && <div className="box"><b>Backup</b><span>{pool.find((p) => !stops.includes(p))?.name ?? 'No other place fits these answers'}</span></div>}
    {msg && <p role="status">{msg}</p>}
    {stops.length > 0 && <button className="btn" onClick={() => navigator.clipboard.writeText(text()).then(() => setMsg('Copied.'), () => setMsg('Could not copy.'))}>Copy to share</button>}
  </>);

  return (<>
    <h1>Plan my hangout</h1>
    <Chips label="Starting from" options={AREAS} value={f.area} onPick={pick('area')} />
    <Chips label="With" options={['Solo', 'Date', 'Friends', 'Family']} value={f.who} onPick={pick('who')} />
    <Chips label="Doing" options={['Food', 'Activity', 'Night out', 'Shop']} value={f.type} onPick={pick('type')} />
    <Chips label="Mood" options={['Chill', 'Hype', 'Fancy', 'New']} value={f.mood} onPick={pick('mood')} />
    <Chips label="Budget each" options={Object.keys(BUDGETS)} value={f.budget} onPick={pick('budget')} />
    <Chips label="Getting there" options={['Car', 'Transit', 'Rideshare', 'Walk']} value={f.go} onPick={pick('go')} />
    <label className="check"><input type="checkbox" checked={badWeather} onChange={(e) => setBad(e.target.checked)} />Rain, snow or very cold: keep it indoors</label>
    {error && <p role="alert">{error}</p>}
    <button className="btn" disabled={loading || !!error} onClick={build}>Build my plan</button>
  </>);
}
