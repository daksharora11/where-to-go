'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { db, useListings, useUser, useAdult } from '@/lib/supabase';
import { AREAS } from '@/lib/planner';
import { useLive } from '@/lib/live';
import { allowed, buildOptions, finish, makePlans, minutes, readRequest, type Ask, type Kind, type Plan } from '@/lib/smart';
import { Chips } from '@/lib/ui';
import { useWeather } from '@/lib/weather';
import { Share } from '@/lib/share';
import { CROWD_WORD } from '@/lib/pulse';

const TIMES = ['Afternoon', 'Evening', 'Late night'] as const;

const BUDGETS: Record<string, number> = { $30: 30, $60: 60, $100: 100, 'No limit': 400 };
const WANTS: [Kind, string][] = [['food', 'Food'], ['dessert', 'Dessert'], ['activity', 'Activity'], ['outdoor', 'Outdoors'], ['shop', 'Shopping'], ['night', 'Night out'], ['party', 'Party']];
const IDEAS = ['Chill date under $80, not too crowded', 'Hype night with friends, then dessert', 'Something new in Brampton, no drinking'];

export default function PlanPage() {
  const { list, scores, loading } = useListings();
  const live = useLive();
  const user = useUser();
  const [adult] = useAdult();
  const [text, setText] = useState('');
  const [f, setF] = useState<Omit<Ask, 'adult' | 'avoid' | 'budget'> & { budget: string }>({ area: 'Brampton', who: 'Date', wants: [], mood: 'Chill', budget: '$100', go: 'Car', time: 'Evening', stops: 2, crowdWish: 'Any', indoorOnly: false, noDrinking: false });
  const [result, setResult] = useState<{ plans: Plan[]; ask: Ask; ai: boolean } | null>(null);
  const [tab, setTab] = useState(0);
  const [liked, setLiked] = useState<Record<string, number>>({});
  const [skipped, setSkipped] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [touchedIndoor, setTouchedIndoor] = useState(false);
  const [groupId, setGroupId] = useState('');
  useEffect(() => { try { setLiked(JSON.parse(localStorage.getItem('liked') ?? '{}')); } catch {} }, []);
  const weather = useWeather(f.area, f.time);
  // Bad weather ticks Indoors only for you, until you choose for yourself.
  useEffect(() => { if (weather && !touchedIndoor) setF((x) => ({ ...x, indoorOnly: weather.bad })); }, [weather, touchedIndoor]);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF({ ...f, [k]: v });
  const options = () => buildOptions(list, scores, live.get);

  // Words typed in the box override the buttons.
  function makeAsk(): Ask {
    const read = readRequest(text);
    return { ...f, budget: BUDGETS[f.budget], avoid: [], adult, ...read };
  }
  function show(ask: Ask, skip: string[], likes = liked) {
    const plans = makePlans(options(), ask, likes, skip);
    setResult({ plans, ask, ai: false }); setTab(0);
  }
  async function askAI() {
    const ask = makeAsk();
    const pool = options().filter((o) => allowed(o, ask));
    const base = makePlans(pool, ask, liked);
    setBusy(true); setMsg('');
    const { data, error } = await db.functions.invoke('plan', { body: { request: text, answers: ask,
      options: pool.slice(0, 25).map((o) => ({ id: o.id, name: o.name, city: o.city, area: o.loc, kind: o.kind, price: o.price, travelMin: minutes(ask.area, o.city, ask.go), moods: o.moods, crowd: o.crowdAt ? o.crowdAt(ask.time === 'Afternoon' ? 14 : ask.time === 'Evening' ? 18 : 22) : o.crowd, rating: o.ratingSample ? null : o.rating })) } });
    setBusy(false);
    // Only accept stops that exist, pass the rules and fit the budget.
    const picks = (data?.stops ?? []).flatMap((s: { id: string; why: string }) => { const o = pool.find((p) => p.id === s.id); return o ? [{ ...o, why: [String(s.why)] }] : []; }).slice(0, 3);
    const plan = picks.length ? finish(picks, ask, `AI: ${String(data.title).slice(0, 60)}`, String(data.note).slice(0, 200)) : null;
    if (error || !plan || plan.total > ask.budget) { setResult({ plans: base, ask, ai: false }); setTab(0); setMsg('AI is not available right now, so these come from the built-in matcher.'); return; }
    setResult({ plans: [plan, ...base.slice(0, 2)], ask, ai: true }); setTab(0);
  }
  function rate(kind: Kind, d: number) {
    const next = { ...liked, [kind]: (liked[kind] ?? 0) + d };
    setLiked(next); try { localStorage.setItem('liked', JSON.stringify(next)); } catch {}
    setMsg(d > 0 ? 'Noted. More like that next time.' : 'Noted. Less of that next time.');
  }
  async function sendToGroup() {
    const payload = result!.plans.map((p) => ({ title: p.title, note: p.note, total: p.total, stops: p.stops.map((s) => ({ name: s.name, city: s.city, at: s.at, price: s.price })) }));
    const { data, error } = await db.rpc('share_plan', { p_plans: payload });
    if (error || !data) return setMsg(error?.message?.includes('daily limit') ? 'You have shared enough plans for today.' : 'Group voting opens once phase4.sql is run (see README).');
    setGroupId(String(data));
  }
  // One-tap changes to the plan you are looking at. Each reruns the matcher with one answer changed.
  function tweak(label: string, patch: Partial<Ask>) { setSkipped([]); show({ ...result!.ask, ...patch }, []); setMsg(`Done: ${label}.`); }
  function swap(id: string) { const s = [...skipped, id]; setSkipped(s); show(result!.ask, s); }

  if (result) {
    const plan = result.plans[Math.min(tab, result.plans.length - 1)];
    return (<>
      <button className="ghost" onClick={() => { setResult(null); setSkipped([]); setMsg(''); setGroupId(''); }}>&larr; Change answers</button>
      {!plan ? <><h1>No match yet</h1><p>Try a higher budget, another time of day or a different way of getting there.</p></> : <>
        <div className="chips">{result.plans.map((p, i) => <button key={p.title} className={`chip ${i === tab ? 'on' : ''}`} aria-pressed={i === tab} onClick={() => setTab(i)}>{p.title}</button>)}</div>
        <h1 style={{ fontSize: 34 }}>{plan.title}</h1>
        <p className="sub">{[result.ask.who, `$${result.ask.budget >= 400 ? 'any' : result.ask.budget} each`, result.ask.time.toLowerCase(), `from ${result.ask.area}`, `${result.ask.stops} ${result.ask.stops === 1 ? 'stop' : 'stops'}`, result.ask.crowdWish !== 'Any' ? result.ask.crowdWish.toLowerCase() : ''].filter(Boolean).join(' · ')}</p>
        {plan.story && <p>{plan.story}</p>}
        <p className="sub">{plan.note} About ${plan.total} each including travel.</p>
        <fieldset><legend>Tweak it</legend><div className="chips">
          <button className="chip" onClick={() => tweak('cheaper', { budget: Math.max(20, Math.round(plan.total * 0.7)) })}>Cheaper</button>
          <button className="chip" onClick={() => tweak('quieter', { crowdWish: 'Quiet' })}>Quieter</button>
          <button className="chip" onClick={() => tweak('livelier', { crowdWish: 'Buzzing' })}>Livelier</button>
          <button className="chip" onClick={() => tweak('closer to home', { sameCity: true })}>Stay in {result.ask.area}</button>
          <button className="chip" disabled={result.ask.stops >= 3} onClick={() => tweak('one more stop', { stops: Math.min(3, result.ask.stops + 1) })}>One more stop</button>
          <button className="chip" disabled={result.ask.stops <= 1} onClick={() => tweak('one fewer stop', { stops: Math.max(1, result.ask.stops - 1) })}>One fewer</button>
          {result.ask.time !== 'Late night' && <button className="chip" onClick={() => tweak('later in the day', { time: TIMES[TIMES.indexOf(result.ask.time) + 1] })}>Later</button>}
          {!result.ask.indoorOnly && <button className="chip" onClick={() => tweak('indoors only', { indoorOnly: true })}>Indoors</button>}
        </div></fieldset>
        {plan.stops.map((s, i) => <div key={s.id} className="box">
          {i > 0 && <span className="sub">{s.walk ? 'A short walk from the last stop (about 5 min)' : `About ${s.legMin ?? minutes(plan.stops[i - 1].city, s.city, result.ask.go)} min from the last stop${s.rush ? ' (rush hour traffic)' : ''}`}</span>}
          <Link href={s.href}><span className="big name">{s.at} · {s.name}</span></Link>
          <span>{s.loc ? `${s.loc}, ${s.city}` : s.city} · {s.priceKnown ? (s.price === 0 ? 'Free' : `from $${s.price}`) : `about $${s.price} (estimate)`}</span>
          {s.crowdThen ? <span className="sub">Expected crowd around {s.at}: <b>{CROWD_WORD[s.crowdThen]}</b> <i className="tag sample">Sample</i></span> : null}
          <span className="sub">{s.why.slice(0, 3).join(' · ')}</span>
          {result.ask.go === 'Transit' && s.rail && <span className="sub">{s.rail}</span>}
          <div className="chips"><button className="chip" onClick={() => swap(s.id)}>Swap</button><button className="chip" onClick={() => rate(s.kind, 1)}>More like this</button><button className="chip" onClick={() => rate(s.kind, -1)}>Less</button></div>
        </div>)}
        {msg && <p role="status">{msg}</p>}
        <button className="btn" onClick={() => navigator.clipboard.writeText(`My plan\n${plan.stops.map((s) => `${s.at} ${s.name}, ${s.city}`).join('\n')}`).then(() => setMsg('Copied.'), () => setMsg('Could not copy.'))}>Copy to share</button>
        {groupId ? <div className="box"><b>Group link ready (valid for 24 hours)</b><Share text="Which plan should we do? Tap your pick." path={`../group/?id=${groupId}`} label="Send to the group chat" /></div>
          : user ? <button className="ghost" onClick={sendToGroup}>Let the group vote on these plans</button> : <p className="sub"><Link href="/signin/"><u>Sign in</u></Link> to send these plans to a group chat to vote.</p>}
        <p className="sub">Times and travel are estimates. Check hours and prices before you go.</p>
      </>}
    </>);
  }

  const read = readRequest(text);
  return (<>
    <h1>Plan my hangout</h1>
    <label>Say it in your words<textarea rows={2} maxLength={300} value={text} placeholder="Chill date under $80, not too crowded" onChange={(e) => setText(e.target.value)} /></label>
    <div className="chips">{IDEAS.map((i) => <button key={i} className="chip" onClick={() => setText(i)}>{i}</button>)}</div>
    {Object.keys(read).length > 0 && <p className="sub">Picked up: {Object.values(read).flat().map((v) => (typeof v === 'boolean' ? '' : typeof v === 'number' ? (v > 3 ? `$${v}` : `${v} stops`) : v)).filter(Boolean).join(', ') || 'your extra limits'}</p>}
    {weather && <div className="box"><b>{weather.when === 'right now' ? 'Right now' : `Around ${weather.when}`} in {f.area}: {weather.label}</b>{weather.heads.length > 0 && <span className="sub">Heads up: {weather.heads.join(', ')}.</span>}{weather.bad && <span className="sub">Winter mode: Indoors only is ticked for you. Untick it if you want outdoor spots.</span>}</div>}
    <Chips label="Starting from" options={AREAS} value={f.area} onPick={(v) => set('area', v as Ask['area'])} />
    <Chips label="With" options={['Solo', 'Date', 'Friends', 'Family']} value={f.who} onPick={(v) => set('who', v as Ask['who'])} />
    <fieldset><legend>Feel like (pick any)</legend><div className="chips">{WANTS.map(([k, t]) => <button key={k} className={`chip ${f.wants.includes(k) ? 'on' : ''}`} aria-pressed={f.wants.includes(k)} onClick={() => set('wants', f.wants.includes(k) ? f.wants.filter((x) => x !== k) : [...f.wants, k])}>{t}</button>)}</div></fieldset>
    <Chips label="Mood" options={['Chill', 'Hype', 'Fancy', 'New']} value={f.mood} onPick={(v) => set('mood', v)} />
    <Chips label="Budget each" options={Object.keys(BUDGETS)} value={f.budget} onPick={(v) => set('budget', v)} />
    <Chips label="When" options={['Afternoon', 'Evening', 'Late night']} value={f.time} onPick={(v) => set('time', v as Ask['time'])} />
    <Chips label="How many stops" options={['1', '2', '3']} value={String(f.stops)} onPick={(v) => set('stops', Number(v))} />
    <Chips label="Crowd" options={['Any', 'Quiet', 'Buzzing']} value={f.crowdWish} onPick={(v) => set('crowdWish', v as Ask['crowdWish'])} />
    <Chips label="Getting there" options={['Car', 'Transit', 'Rideshare', 'Walk']} value={f.go} onPick={(v) => set('go', v)} />
    <label className="check"><input type="checkbox" checked={f.indoorOnly} onChange={(e) => { setTouchedIndoor(true); set('indoorOnly', e.target.checked); }} />Indoors only</label>
    <label className="check"><input type="checkbox" checked={f.noDrinking} onChange={(e) => set('noDrinking', e.target.checked)} />No bars or parties</label>
    <button className="btn" disabled={loading} onClick={() => { setSkipped([]); setMsg(''); show(makeAsk(), []); }}>Show me plans</button>
    {user ? <button className="ghost" disabled={busy || loading} onClick={askAI}>{busy ? 'Thinking...' : 'Ask AI (10 a day)'}</button> : <p className="sub"><Link href="/signin/"><u>Sign in</u></Link> to also try the AI planner.</p>}
    {!adult && <p className="sub">Parties show up once you confirm you are 19+ in Profile.</p>}
  </>);
}
