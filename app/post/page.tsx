'use client';
import { useState } from 'react';
import Link from 'next/link';
import { db, useUser, configured } from '@/lib/supabase';
import { Chips } from '@/lib/ui';
import { AREAS } from '@/lib/planner';

const GENRES = ['Afrobeats', 'Bollywood & Punjabi', 'Techno', 'House', 'Hip hop & R&B', 'Latin', 'Dancehall & Caribbean', 'Electronic', 'Open format'] as const;
const BLANK = { name: '', city: 'Toronto', venue: '', date: '', time: '', price: '', music: 'Open format', link: '', note: '' };

function problem(e: { code?: string; message: string }) {
  if (e.message.includes('daily limit')) return 'You can post 3 parties a day. Try again tomorrow.';
  if (e.code === '23505') return 'That party is already on the list.';
  if (e.code === '28000') return 'Please sign in first.';
  if (e.code === '23514') return 'Check the form. Dates must be in the next 90 days, and names and notes cannot hold links.';
  if (e.code === 'PGRST202' || e.code === '42883') return 'Posting opens once phase5.sql is run (see README).';
  return 'Could not post. Please try again.';
}

export default function PostParty() {
  const user = useUser();
  const [f, setF] = useState(BLANK);
  const [msg, setMsg] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const today = new Date().toLocaleDateString('en-CA');
  const max = new Date(Date.now() + 90 * 864e5).toLocaleDateString('en-CA');
  const set = (k: keyof typeof BLANK) => (v: string) => setF({ ...f, [k]: v });
  const text = (k: keyof typeof BLANK, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) =>
    <label>{label}<input {...props} value={f[k]} onChange={(e) => set(k)(e.target.value)} /></label>;

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg('');
    const { error } = await db.rpc('post_party', { p_name: f.name, p_city: f.city, p_venue: f.venue, p_date: f.date, p_time: f.time, p_price: f.price === '' ? null : Number(f.price),
      p_music: f.music, p_link: f.link, p_note: f.note });
    setBusy(false);
    if (error) return setMsg(problem(error));
    setDone(true); setF(BLANK);
  }

  return (<>
    <h1>Post your party</h1>
    <p className="sub">Hosting or heard about a night out in the GTA? Add it so others can find it. It goes up right away, marked as posted by a member and not verified. Three reports from different people hide it.</p>
    {!configured ? <p>The app is not connected to its database yet.</p>
      : user === undefined ? <p>Loading...</p>
      : !user ? <Link className="ghost" href="/signin/">Sign in to post a party</Link>
      : done ? <section><p role="status">Posted. Find it under Explore, Night out. You can post 3 a day.</p>
          <button className="btn" onClick={() => setDone(false)}>Post another</button><Link className="ghost" href="/explore/">Back to Explore</Link></section>
      : <form className="voting" onSubmit={send}>
          {text('name', 'Party name', { required: true, minLength: 3, maxLength: 80 })}
          <Chips label="City" options={AREAS} value={f.city} onPick={set('city')} />
          {text('venue', 'Venue', { required: true, minLength: 2, maxLength: 80 })}
          {text('date', 'Date', { type: 'date', required: true, min: today, max })}
          {text('time', 'Start time, like 10:00 PM (optional)', { pattern: '(1[0-2]|[1-9]):[0-5][0-9] (AM|PM)', title: 'Use a format like 10:00 PM', maxLength: 8 })}
          {text('price', 'Ticket price in dollars, 0 if free (optional)', { type: 'number', min: 0, max: 500, step: '0.01' })}
          <Chips label="Music" options={GENRES} value={f.music} onPick={set('music')} />
          {text('link', 'Ticket or details link, https only (optional)', { type: 'url', maxLength: 300, pattern: 'https://.*' })}
          {text('note', 'Note, up to 140 characters, no links (optional)', { maxLength: 140 })}
          <p className="sub">Parties are 19+ unless an admin changes it. No links in the name or note. Please only post real events.</p>
          {msg && <p role="status">{msg}</p>}
          <button className="btn" disabled={busy || !f.name || !f.venue || !f.date}>{busy ? 'Posting...' : 'Post party'}</button>
        </form>}
  </>);
}
