'use client';
import { useCallback, useEffect, useState } from 'react';
import { db, useUser } from '@/lib/supabase';
import { AREAS, type Listing } from '@/lib/planner';

const BLANK = { id: '', kind: 'place', name: '', city: 'Brampton', address: '', type: 'Activity', moods: [] as string[], good_for: [] as string[],
  price_from: '', price_note: '', indoor: true, adult_only: false, event_date: '', occasion: '', lineup: '', source_url: '', status: 'live' };

export default function Admin() {
  const user = useUser();
  const [ok, setOk] = useState<boolean>();
  const [list, setList] = useState<Listing[]>([]);
  const [flags, setFlags] = useState<{ id: string; reason: string; listing_id: string }[]>([]);
  const [f, setF] = useState(BLANK);
  const [msg, setMsg] = useState('');
  const load = useCallback(async () => {
    setList(((await db.from('listings').select('*').order('name')).data ?? []) as Listing[]);
    setFlags((await db.from('flags').select('id,reason,listing_id')).data ?? []);
  }, []);
  useEffect(() => {
    if (user === undefined) return;
    if (!user) return setOk(false);
    db.from('admins').select('user_id').then(({ data }) => { setOk(!!data?.length); if (data?.length) load(); });
  }, [user, load]);
  if (ok === undefined) return <p>Loading...</p>;
  if (!ok) return <p>This page is for the app owner.</p>;

  const set = (k: string, v: unknown) => setF({ ...f, [k]: v });
  const toggle = (k: 'moods' | 'good_for', v: string) => set(k, f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v]);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    const { id, lineup, ...rest } = f;
    const row = { ...rest, ...(f.kind === 'event' && lineup ? { lineup } : {}), price_from: f.price_from === '' ? null : Number(f.price_from), event_date: f.event_date || null, occasion: f.occasion || null,
      checked_on: new Date().toLocaleDateString('en-CA') };
    const { error } = id ? await db.from('listings').update(row).eq('id', id) : await db.from('listings').insert(row);
    setMsg(error ? `Not saved: ${error.message}` : 'Saved.');
    if (!error) { setF(BLANK); load(); }
  }
  const edit = (l: Listing) => { setF({ ...BLANK, ...l, price_from: l.price_from === null ? '' : String(l.price_from), event_date: l.event_date ?? '', occasion: l.occasion ?? '', lineup: l.lineup ?? '' }); scrollTo(0, 0); };
  const text = (k: 'name' | 'address' | 'price_from' | 'price_note' | 'occasion' | 'lineup' | 'source_url' | 'event_date', label: string, type = 'text', required = false) =>
    <label>{label}<input type={type} step="0.01" required={required} value={f[k]} onChange={(e) => set(k, e.target.value)} /></label>;
  const select = (k: 'kind' | 'city' | 'type' | 'status', label: string, options: readonly string[]) =>
    <label>{label}<select value={f[k]} onChange={(e) => set(k, e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select></label>;
  return (<>
    <h1>{f.id ? 'Edit listing' : 'Add listing'}</h1>
    <form onSubmit={save}>
      {select('kind', 'Kind', ['place', 'event'])}{text('name', 'Name', 'text', true)}{select('city', 'City', AREAS)}{text('address', 'Address')}
      {select('type', 'Type', ['Food', 'Activity', 'Night out', 'Shop'])}
      {(['moods', 'good_for'] as const).map((k) => <fieldset key={k}><legend>{k === 'moods' ? 'Moods' : 'Good for'}</legend><div className="chips">
        {(k === 'moods' ? ['Chill', 'Hype', 'Fancy', 'New'] : ['Solo', 'Date', 'Friends', 'Family']).map((o) =>
          <button type="button" key={o} className={`chip ${f[k].includes(o) ? 'on' : ''}`} aria-pressed={f[k].includes(o)} onClick={() => toggle(k, o)}>{o}</button>)}</div></fieldset>)}
      {text('price_from', 'Price from ($, leave empty if unknown)', 'number')}{text('price_note', 'Price note')}
      {f.kind === 'event' && <>{text('event_date', 'Date', 'date', true)}{text('occasion', 'Occasion or music')}{text('lineup', 'Lineup (needs phase2.sql)')}</>}
      {text('source_url', 'Source link (https)', 'url')}
      <label className="check"><input type="checkbox" checked={f.indoor} onChange={(e) => set('indoor', e.target.checked)} />Indoors</label>
      <label className="check"><input type="checkbox" checked={f.adult_only} onChange={(e) => set('adult_only', e.target.checked)} />19+ only</label>
      {select('status', 'Status', ['live', 'hidden'])}
      {msg && <p role="status">{msg}</p>}
      <button className="btn">Save listing</button>
      {f.id && <button type="button" className="ghost" onClick={() => setF(BLANK)}>Cancel</button>}
    </form>
    <h2>Reports ({flags.length})</h2>
    {flags.map((x) => <div className="box" key={x.id}><b>{list.find((l) => l.id === x.listing_id)?.name}</b><span>{x.reason}</span>
      <button className="ghost" onClick={async () => { await db.from('flags').delete().eq('id', x.id); load(); }}>Done</button></div>)}
    <h2>Listings ({list.length})</h2>
    {list.map((l) => <button className="ghost" key={l.id} onClick={() => edit(l)}>{l.name}{l.status === 'hidden' ? ' (hidden)' : ''}</button>)}
  </>);
}
